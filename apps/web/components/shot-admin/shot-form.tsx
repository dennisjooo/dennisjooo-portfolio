"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { TRPCClientErrorLike } from "@trpc/client";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { FormField } from "@/components/admin/shared/FormField";
import { formStyles } from "@/components/admin/shared/formStyles";
import { sha256Hex } from "@/components/shot-admin/sha256-hex";
import { ShotPhotoField } from "@/components/shot-admin/shot-photo-field";
import { useRefreshShots } from "@/components/shot-admin/use-refresh-shots";
import {
  emptyPhotoMetadataUpdates,
  readShotPhotoMetadata,
} from "@/components/shot-admin/read-shot-photo-metadata";
import {
  prepareShotPhoto,
  putPreparedShotPhoto,
  thumbUrlWithFrame,
  type PreparedShotPhoto,
} from "@/components/shot-admin/upload-shot-photo";
import { DatePicker } from "@/components/shot-admin/date-picker";
import { TimePicker } from "@/components/shot-admin/time-picker";
import {
  joinTakenAt,
  splitTakenAt,
  toTakenAtInputValue,
} from "@/components/shots/format-shot-date";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { useTRPC } from "@/lib/trpc/client";
import { ShotCreateSchema, ShotUpdateSchema } from "@/schemas/shot";
import type { ShotAdminDto } from "@/schemas/shot-dto";
import type { AppRouter } from "@/lib/trpc/router";

type FormInput = z.input<typeof ShotCreateSchema>;
type FormOutput = z.output<typeof ShotCreateSchema>;
type FieldName = keyof FormInput;

const METADATA_FIELDS = [
  "title",
  "place",
  "takenAt",
  "notes",
  "isKept",
] as const satisfies readonly FieldName[];

const FIELD_NAMES = [
  ...METADATA_FIELDS,
  "imageUrl",
  "thumbUrl",
] as const satisfies readonly FieldName[];

function isFieldName(name: string): name is FieldName {
  return (FIELD_NAMES as readonly string[]).includes(name);
}

const EMPTY_VALUES: FormInput = {
  title: "",
  place: "",
  takenAt: "",
  notes: "",
  isKept: false,
  imageUrl: "",
  thumbUrl: "",
};

function toFormValues(shot: ShotAdminDto): FormInput {
  return {
    title: shot.title,
    place: shot.place,
    takenAt: toTakenAtInputValue(shot.takenAt),
    notes: shot.notes ?? "",
    isKept: shot.isKept,
    imageUrl: shot.imageUrl,
    thumbUrl: shot.thumbUrl,
  };
}

function describedBy(id: FieldName, error?: string): string {
  return [`${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
}

export function ShotForm({
  shot,
  secondaryAction,
}: {
  shot?: ShotAdminDto;
  secondaryAction?: ReactNode;
}) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();
  const refresh = useRefreshShots();
  // One key per form instance, so a resubmit after a failure cannot create a second shot.
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [serverError, setServerError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const stagedFileRef = useRef<File | null>(null);
  const imageSha256Ref = useRef<string | null>(null);
  const preparedPhotoRef = useRef<PreparedShotPhoto | null>(null);
  const photoMetaGenRef = useRef(0);
  const persistedIdRef = useRef(shot?.id);
  const changeNoRef = useRef(shot?.changeNo);
  // Hiding or reactivating from this page bumps changeNo; the next save must send it.
  useEffect(() => {
    changeNoRef.current = shot?.changeNo;
  }, [shot?.changeNo]);
  const presign = useMutation(trpc.uploads.presign.mutationOptions());

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(ShotCreateSchema),
    defaultValues: shot ? toFormValues(shot) : EMPTY_VALUES,
  });
  const { errors } = form.formState;
  const imageUrl = useWatch({ control: form.control, name: "imageUrl" });

  function fieldString(value: unknown): string {
    return typeof value === "string" ? value : "";
  }

  async function fillFromPhotoMetadata(file: File) {
    const gen = (photoMetaGenRef.current += 1);
    try {
      const meta = await readShotPhotoMetadata(await file.arrayBuffer());
      if (gen !== photoMetaGenRef.current) return;
      const updates = emptyPhotoMetadataUpdates(
        {
          takenAt: fieldString(form.getValues("takenAt")),
          place: fieldString(form.getValues("place")),
        },
        { takenAt: meta.takenAt, place: meta.place },
      );
      if (updates.takenAt) form.setValue("takenAt", updates.takenAt);
      if (updates.place) form.setValue("place", updates.place);
      if (updates.place || !meta.gps || fieldString(form.getValues("place"))) {
        return;
      }
      const { place } = await queryClient.fetchQuery(
        trpc.uploads.placeFromGps.queryOptions(meta.gps),
      );
      if (gen !== photoMetaGenRef.current) return;
      if (place && !fieldString(form.getValues("place"))) {
        form.setValue("place", place);
      }
    } catch {
      // Keep whatever the admin already typed.
    }
  }

  async function onSaved() {
    await refresh();
    router.push("/admin/shots");
  }

  function onFailed(error: TRPCClientErrorLike<AppRouter>) {
    setServerError(error.message);
    for (const field of (error.data && "details" in error.data
      ? error.data.details?.fields
      : undefined) ?? []) {
      const name = field.path.replace(/^shot\./, "");
      if (isFieldName(name)) form.setError(name, { message: field.message });
    }
  }

  const create = useMutation(
    trpc.shots.create.mutationOptions({
      trpc: { context: { idempotencyKey } },
      onError: onFailed,
    }),
  );
  const update = useMutation(
    trpc.shots.update.mutationOptions({
      onError: onFailed,
    }),
  );
  const isSaving = create.isPending || update.isPending;
  const isBusy = isSaving || isUploading;

  async function saveShot(values: FormOutput, imageSha256: string | null) {
    const id = persistedIdRef.current;
    const changeNo = changeNoRef.current;
    if (id && changeNo != null) {
      const parsed = ShotUpdateSchema.safeParse({
        ...values,
        changeNo,
        ...(imageSha256 ? { imageSha256 } : {}),
      });
      if (!parsed.success) {
        setServerError(SHOT_COPY.form.saveFailed);
        throw new Error("invalid update");
      }
      const saved = await update.mutateAsync({ id, shot: parsed.data });
      changeNoRef.current = saved.changeNo;
      return;
    }
    const saved = await create.mutateAsync(
      imageSha256 ? { ...values, imageSha256 } : values,
    );
    persistedIdRef.current = saved.id;
    changeNoRef.current = saved.changeNo;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    const file = stagedFileRef.current;
    const ready = await form.trigger(file ? METADATA_FIELDS : FIELD_NAMES);
    if (!ready) return;
    if (!file && !form.getValues("imageUrl")) {
      form.setError("imageUrl", { message: SHOT_COPY.form.photoRequired });
      return;
    }

    let imageSha256 = imageSha256Ref.current;
    let prepared = preparedPhotoRef.current;
    if (file) {
      try {
        const sha256 = await sha256Hex(await file.arrayBuffer());
        const { inUse } = await queryClient.fetchQuery({
          ...trpc.shots.imageHashInUse.queryOptions({
            sha256,
            exceptId: persistedIdRef.current ?? shot?.id,
          }),
          staleTime: 0,
        });
        if (inUse) {
          form.setError("imageUrl", {
            message: SHOT_COPY.form.photoDuplicate,
          });
          return;
        }
        if (!prepared) {
          prepared = await prepareShotPhoto(file, (input) =>
            presign.mutateAsync(input),
          );
          preparedPhotoRef.current = prepared;
          imageSha256Ref.current = sha256;
        }
        imageSha256 = sha256;
        form.setValue("imageUrl", prepared.signed.image.publicUrl);
        form.setValue("thumbUrl", thumbUrlWithFrame(prepared));
      } catch {
        form.setError("imageUrl", {
          message: SHOT_COPY.form.photoUploadFailed,
        });
        return;
      }
    }

    const parsed = ShotCreateSchema.safeParse(form.getValues());
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const name = String(issue.path[0] ?? "");
        if (isFieldName(name)) {
          form.setError(name, { message: issue.message });
        }
      }
      return;
    }

    try {
      await saveShot(parsed.data, imageSha256);
    } catch {
      return;
    }

    if (prepared) {
      setIsUploading(true);
      try {
        await putPreparedShotPhoto(prepared);
        stagedFileRef.current = null;
        preparedPhotoRef.current = null;
      } catch {
        form.setError("imageUrl", {
          message: SHOT_COPY.form.photoUploadFailed,
        });
        return;
      } finally {
        setIsUploading(false);
      }
    }

    await onSaved();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-6">
      {serverError && (
        <div role="alert" className="border border-destructive p-4 text-sm">
          <p className="font-medium">{SHOT_COPY.form.saveFailed}</p>
          <p className="text-muted-foreground">
            {serverError}
            {imageUrl ? ` ${SHOT_COPY.form.photoSaveAgain}` : ""}
          </p>
        </div>
      )}
      <fieldset className="grid grid-cols-1 gap-6 border-0 p-0 md:grid-cols-5 md:items-stretch">
        <div className="order-2 flex flex-col gap-6 md:order-1 md:col-span-2 md:self-start">
          <FormField
            htmlFor="title"
            label={SHOT_COPY.form.title}
            hint={SHOT_COPY.form.titleHint}
            error={errors.title?.message}
          >
            <input
              id="title"

              className={formStyles.input}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={describedBy("title", errors.title?.message)}
              {...form.register("title")}
            />
          </FormField>

          <FormField
            htmlFor="place"
            label={SHOT_COPY.form.place}
            hint={SHOT_COPY.form.placeHint}
            error={errors.place?.message}
          >
            <input
              id="place"

              className={formStyles.input}
              aria-invalid={Boolean(errors.place)}
              aria-describedby={describedBy("place", errors.place?.message)}
              {...form.register("place")}
            />
          </FormField>

          <FormField
            htmlFor="takenAt"
            label={SHOT_COPY.form.takenAt}
            hint={SHOT_COPY.form.takenAtHint}
            error={errors.takenAt?.message}
          >
            <Controller
              control={form.control}
              name="takenAt"
              render={({ field }) => {
                const { date, time } = splitTakenAt(fieldString(field.value));
                return (
                  <div className="grid grid-cols-[1fr_8rem] gap-2">
                    <DatePicker
                      id="takenAt"
                      value={date}
                      onChange={(nextDate) =>
                        field.onChange(joinTakenAt(nextDate, time))
                      }
                      onBlur={field.onBlur}
                      aria-invalid={Boolean(errors.takenAt)}
                      aria-describedby={describedBy(
                        "takenAt",
                        errors.takenAt?.message,
                      )}
                    />
                    <TimePicker
                      id="takenTime"
                      aria-label={SHOT_COPY.form.takenTime}
                      disabled={!date}
                      value={time}
                      onChange={(nextTime) =>
                        field.onChange(joinTakenAt(date, nextTime))
                      }
                      onBlur={field.onBlur}
                    />
                  </div>
                );
              }}
            />
          </FormField>

          <FormField
            htmlFor="notes"
            label={SHOT_COPY.form.notes}
            hint={SHOT_COPY.form.notesHint}
            error={errors.notes?.message}
          >
            <textarea
              id="notes"
              rows={4}
              className={formStyles.input}
              aria-invalid={Boolean(errors.notes)}
              aria-describedby={describedBy("notes", errors.notes?.message)}
              {...form.register("notes")}
            />
          </FormField>

          <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              {...form.register("isKept")}
            />
            {SHOT_COPY.form.isKept}
          </label>
        </div>

        <div className="order-1 md:order-2 md:col-span-3 md:self-start">
          <div>
            <ShotPhotoField
              id="imageUrl"
              imageUrl={imageUrl}
              label={SHOT_COPY.form.photo}
              hint={SHOT_COPY.form.photoHint}
              error={
                !errors.imageUrl?.message
                  ? undefined
                  : errors.imageUrl.message ===
                      "Enter a full http or https URL."
                    ? SHOT_COPY.form.photoRequired
                    : errors.imageUrl.message
              }
              disabled={isBusy}
              onError={(message) => {
                if (message) {
                  form.setError("imageUrl", { message });
                  return;
                }
                form.clearErrors("imageUrl");
              }}
              onFile={(file) => {
                stagedFileRef.current = file;
                preparedPhotoRef.current = null;
                imageSha256Ref.current = null;
                if (file) void fillFromPhotoMetadata(file);
                else photoMetaGenRef.current += 1;
              }}
            />
          </div>
          <input type="hidden" {...form.register("imageUrl")} />
          <input type="hidden" {...form.register("thumbUrl")} />
        </div>

        <div className="order-3 flex flex-wrap items-center gap-3 md:col-span-5">
          <button
            type="submit"
            disabled={isBusy}
            className={`min-w-32 ${formStyles.submitButton}`}
          >
            {isUploading
              ? SHOT_COPY.form.photoUploading
              : isSaving
                ? SHOT_COPY.form.saving
                : shot
                  ? SHOT_COPY.form.save
                  : SHOT_COPY.form.create}
          </button>
          {secondaryAction}
        </div>
      </fieldset>
    </form>
  );
}
