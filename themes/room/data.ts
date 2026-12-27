import { url } from '../../lib/site';
export { storageKey } from '../../lib/site';
import room from '../../.generated/room.json';
import type { RoomData } from './prepare';

export const { me, tapes, templates }: RoomData & { templates: string } = room;
export const workBase = url('/work/');
