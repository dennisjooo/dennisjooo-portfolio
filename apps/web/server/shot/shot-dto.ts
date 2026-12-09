import type { Shot } from "@/domain/shot/shot";
import type { ShotAdminDto, ShotPublicDto } from "@/schemas/shot-dto";

export function toShotPublicDto(shot: Shot): ShotPublicDto {
  return {
    id: shot.id,
    title: shot.title,
    place: shot.place,
    takenAt: shot.takenAt.toISOString(),
    notes: shot.notes,
    imageUrl: shot.imageUrl,
    thumbUrl: shot.thumbUrl,
    createDate: shot.createDate.toISOString(),
  };
}

export function toShotAdminDto(shot: Shot): ShotAdminDto {
  return {
    ...toShotPublicDto(shot),
    isKept: shot.isKept,
    recordStatus: shot.recordStatus,
    changeNo: shot.changeNo,
    changeDate: shot.changeDate.toISOString(),
  };
}
