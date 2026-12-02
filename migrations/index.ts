import * as migration_20261126_142918_initial from './20261126_142918_initial';
import * as migration_20261129_082939_media from './20261129_082939_media';
import * as migration_20261129_144510_catalogue from './20261129_144510_catalogue';
import * as migration_20261129_145521_superadmin from './20261129_145521_superadmin';
import * as migration_20261129_145522_first_superadmin from './20261129_145522_first_superadmin';
import * as migration_20261129_155334_home from './20261129_155334_home';
import * as migration_20261129_170637_media_sizes from './20261129_170637_media_sizes';
import * as migration_20261130_145543_artwork_size_title from './20261130_145543_artwork_size_title';
import * as migration_20261202_123621_registration from './20261202_123621_registration';

export const migrations = [
  {
    up: migration_20261126_142918_initial.up,
    down: migration_20261126_142918_initial.down,
    name: '20261126_142918_initial',
  },
  {
    up: migration_20261129_082939_media.up,
    down: migration_20261129_082939_media.down,
    name: '20261129_082939_media',
  },
  {
    up: migration_20261129_144510_catalogue.up,
    down: migration_20261129_144510_catalogue.down,
    name: '20261129_144510_catalogue',
  },
  {
    up: migration_20261129_145521_superadmin.up,
    down: migration_20261129_145521_superadmin.down,
    name: '20261129_145521_superadmin',
  },
  {
    up: migration_20261129_145522_first_superadmin.up,
    down: migration_20261129_145522_first_superadmin.down,
    name: '20261129_145522_first_superadmin',
  },
  {
    up: migration_20261129_155334_home.up,
    down: migration_20261129_155334_home.down,
    name: '20261129_155334_home',
  },
  {
    up: migration_20261129_170637_media_sizes.up,
    down: migration_20261129_170637_media_sizes.down,
    name: '20261129_170637_media_sizes',
  },
  {
    up: migration_20261130_145543_artwork_size_title.up,
    down: migration_20261130_145543_artwork_size_title.down,
    name: '20261130_145543_artwork_size_title',
  },
  {
    up: migration_20261202_123621_registration.up,
    down: migration_20261202_123621_registration.down,
    name: '20261202_123621_registration'
  },
];
