import type { Shot } from "@/domain/shot/shot";
import type { ShotPage } from "@/domain/shot/shot-service";
import type {
  ShotAdminDto,
  ShotPublicDetailDto,
  ShotPublicDto,
} from "@/schemas/shot-dto";

export function toShotPublicDto(shot: Shot): ShotPublicDto {
  return {
    id: shot.id,
    title: shot.title,
    place: shot.place,
    takenAt: shot.takenAt.toISOString(),
    notes: shot.notes,
    imageUrl: shot.imageUrl,
    thumbUrl: shot.thumbUrl,
  };
}

export function toShotPublicDetailDto(shot: Shot): ShotPublicDetailDto {
  return {
    ...toShotPublicDto(shot),
    createDate: shot.createDate.toISOString(),
  };
}

export function toShotAdminDto(shot: Shot): ShotAdminDto {
  return {
    ...toShotPublicDetailDto(shot),
    isKept: shot.isKept,
    recordStatus: shot.recordStatus,
    changeNo: shot.changeNo,
    changeDate: shot.changeDate.toISOString(),
  };
}

export function toPageDto<T>(page: ShotPage, map: (shot: Shot) => T) {
  return { items: page.items.map(map), nextCursor: page.nextCursor };
}
