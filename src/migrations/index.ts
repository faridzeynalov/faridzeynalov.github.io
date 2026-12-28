import * as migration_20261028_102320_initial from './20261028_102320_initial';
import * as migration_20261028_104202_remove_kofe_link from './20261028_104202_remove_kofe_link';
import * as migration_20261028_111540_services_and_projects from './20261028_111540_services_and_projects';
import * as migration_20261028_114842_content_collections from './20261028_114842_content_collections';
import * as migration_20261028_120325_drop_services_page from './20261028_120325_drop_services_page';
import * as migration_20261028_132615_user_avatar from './20261028_132615_user_avatar';
import * as migration_20261028_145841_media_and_settings_files from './20261028_145841_media_and_settings_files';
import * as migration_20261028_160300_three_language_fields from './20261028_160300_three_language_fields';
import * as migration_20261028_165258_client_portal from './20261028_165258_client_portal';
import * as migration_20261028_191605_comment_replies from './20261028_191605_comment_replies';
import * as migration_20261028_205237_project_screens from './20261028_205237_project_screens';
import * as migration_20261029_095958_portal_showcase from './20261029_095958_portal_showcase';
import * as migration_20261110_091350_charity_industry from './20261110_091350_charity_industry';
import * as migration_20261227_200815_website_appearance from './20261227_200815_website_appearance';
import * as migration_20261228_134909_contact_messages from './20261228_134909_contact_messages';

export const migrations = [
  {
    up: migration_20261028_102320_initial.up,
    down: migration_20261028_102320_initial.down,
    name: '20261028_102320_initial',
  },
  {
    up: migration_20261028_104202_remove_kofe_link.up,
    down: migration_20261028_104202_remove_kofe_link.down,
    name: '20261028_104202_remove_kofe_link',
  },
  {
    up: migration_20261028_111540_services_and_projects.up,
    down: migration_20261028_111540_services_and_projects.down,
    name: '20261028_111540_services_and_projects',
  },
  {
    up: migration_20261028_114842_content_collections.up,
    down: migration_20261028_114842_content_collections.down,
    name: '20261028_114842_content_collections',
  },
  {
    up: migration_20261028_120325_drop_services_page.up,
    down: migration_20261028_120325_drop_services_page.down,
    name: '20261028_120325_drop_services_page',
  },
  {
    up: migration_20261028_132615_user_avatar.up,
    down: migration_20261028_132615_user_avatar.down,
    name: '20261028_132615_user_avatar',
  },
  {
    up: migration_20261028_145841_media_and_settings_files.up,
    down: migration_20261028_145841_media_and_settings_files.down,
    name: '20261028_145841_media_and_settings_files',
  },
  {
    up: migration_20261028_160300_three_language_fields.up,
    down: migration_20261028_160300_three_language_fields.down,
    name: '20261028_160300_three_language_fields',
  },
  {
    up: migration_20261028_165258_client_portal.up,
    down: migration_20261028_165258_client_portal.down,
    name: '20261028_165258_client_portal',
  },
  {
    up: migration_20261028_191605_comment_replies.up,
    down: migration_20261028_191605_comment_replies.down,
    name: '20261028_191605_comment_replies',
  },
  {
    up: migration_20261028_205237_project_screens.up,
    down: migration_20261028_205237_project_screens.down,
    name: '20261028_205237_project_screens',
  },
  {
    up: migration_20261029_095958_portal_showcase.up,
    down: migration_20261029_095958_portal_showcase.down,
    name: '20261029_095958_portal_showcase',
  },
  {
    up: migration_20261110_091350_charity_industry.up,
    down: migration_20261110_091350_charity_industry.down,
    name: '20261110_091350_charity_industry',
  },
  {
    up: migration_20261227_200815_website_appearance.up,
    down: migration_20261227_200815_website_appearance.down,
    name: '20261227_200815_website_appearance',
  },
  {
    up: migration_20261228_134909_contact_messages.up,
    down: migration_20261228_134909_contact_messages.down,
    name: '20261228_134909_contact_messages'
  },
];
