import * as migration_20261126_142918_initial from './20261126_142918_initial';
import * as migration_20261129_082939_media from './20261129_082939_media';

export const migrations = [
  {
    up: migration_20261126_142918_initial.up,
    down: migration_20261126_142918_initial.down,
    name: '20261126_142918_initial',
  },
  {
    up: migration_20261129_082939_media.up,
    down: migration_20261129_082939_media.down,
    name: '20261129_082939_media'
  },
];
