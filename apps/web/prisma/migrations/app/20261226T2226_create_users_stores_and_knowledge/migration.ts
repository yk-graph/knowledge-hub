#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/08cd4bffe76046029ea570316333f5bd2517a656c4c6d44aabf1c1a466fcf460/contract';
import endContract from '../../snapshots/08cd4bffe76046029ea570316333f5bd2517a656c4c6d44aabf1c1a466fcf460/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/906d1c831f080f4f2de7658a635aba0795a567b4512a913b4aff18dd836a01d2/contract';
import startContract from '../../snapshots/906d1c831f080f4f2de7658a635aba0795a567b4512a913b4aff18dd836a01d2/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'accounts',
        columns: [
          col('access_token', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('access_token_expires_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('account_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id_token', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('password', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('provider_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('refresh_token', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('refresh_token_expires_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('scope', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'categories',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('is_default', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('store_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'companies',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('active'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('suspended_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'companies_code_format_ac6675b6',
            sql`code ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(code) <= 16`,
          ),
          checkExpression(
            'companies_status_check_697c26d8',
            sql`"status" IN ('active', 'suspended')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'invitations',
        columns: [
          col('accepted_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('company_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('expires_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('invited_by', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('store_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('token_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'invitations_role_check_39f0a834',
            sql`"role" IN ('super_admin', 'owner', 'manager', 'employee')`,
          ),
          checkExpression(
            'invitations_store_matches_role_698626d1',
            sql`(role IN ('super_admin', 'owner')) = (store_id IS NULL)`,
          ),
          checkExpression(
            'invitations_super_admin_has_no_company_f29dd3f2',
            sql`(role = 'super_admin') = (company_id IS NULL)`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'knowledge_items',
        columns: [
          col('archived_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('archived_by', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('category_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('current_version_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('draft'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('store_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'knowledge_items_active_has_version_97a8aebf',
            sql`status <> 'active' OR current_version_id IS NOT NULL`,
          ),
          checkExpression(
            'knowledge_items_id_format_d36b903e',
            sql`id ~ '^[a-z0-9-]+_[a-z0-9-]+_[0-9]{4}$'`,
          ),
          checkExpression(
            'knowledge_items_status_check_ee326507',
            sql`"status" IN ('draft', 'active', 'archived')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'knowledge_sections',
        columns: [
          col('body', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('heading', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('section_key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('version_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'knowledge_versions',
        columns: [
          col('base_version_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_by', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('description', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('item_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('locale', 'text', {
            notNull: true,
            default: lit('en'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('published_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('restored_from_version_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('draft'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('version_no', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'knowledge_versions_published_a343f653',
            sql`(status = 'draft') = (published_at IS NULL) AND (status = 'draft') = (version_no IS NULL)`,
          ),
          checkExpression(
            'knowledge_versions_status_check_ee326507',
            sql`"status" IN ('draft', 'active', 'archived')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'memberships',
        columns: [
          col('company_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('ended_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('active'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('store_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'memberships_owner_has_no_store_2d596fb1',
            sql`(role = 'owner') = (store_id IS NULL)`,
          ),
          checkExpression(
            'memberships_role_check_cc3406db',
            sql`"role" IN ('owner', 'manager', 'employee')`,
          ),
          checkExpression(
            'memberships_status_check_39370351',
            sql`"status" IN ('active', 'disabled')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'sessions',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('current_membership_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('expires_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ip_address', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('token', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_agent', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('user_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'stores',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('company_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('active'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('timezone', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'stores_code_format_ac6675b6',
            sql`code ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(code) <= 16`,
          ),
          checkExpression('stores_status_check_697c26d8', sql`"status" IN ('active', 'suspended')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'users',
        columns: [
          col('avatar_key', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email_verified', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('is_super_admin', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('preferred_locale', 'text', {
            notNull: true,
            default: lit('en'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'verifications',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expires_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('identifier', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('value', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'accounts',
        constraint: 'accounts_provider_id_account_id_key',
        columns: ['provider_id', 'account_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'categories',
        constraint: 'categories_id_store_id_key',
        columns: ['id', 'store_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'categories',
        constraint: 'categories_store_id_name_key',
        columns: ['store_id', 'name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'companies',
        constraint: 'companies_code_key',
        columns: ['code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'invitations',
        constraint: 'invitations_token_hash_key',
        columns: ['token_hash'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'knowledge_sections',
        constraint: 'knowledge_sections_version_id_position_key',
        columns: ['version_id', 'position'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'knowledge_sections',
        constraint: 'knowledge_sections_version_id_section_key_key',
        columns: ['version_id', 'section_key'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'knowledge_versions',
        constraint: 'knowledge_versions_id_item_id_key',
        columns: ['id', 'item_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'knowledge_versions',
        constraint: 'knowledge_versions_item_id_version_no_key',
        columns: ['item_id', 'version_no'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'memberships',
        constraint: 'memberships_user_id_store_id_key',
        columns: ['user_id', 'store_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'sessions',
        constraint: 'sessions_token_key',
        columns: ['token'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stores',
        constraint: 'stores_company_id_code_key',
        columns: ['company_id', 'code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stores',
        constraint: 'stores_id_company_id_key',
        columns: ['id', 'company_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'accounts',
        index: 'accounts_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'categories',
        index: 'categories_one_default_37a10c74',
        columns: ['store_id'],
        extras: { where: sql`is_default`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'categories',
        index: 'categories_store_id_idx_e817cc5e',
        columns: ['store_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'invitations',
        index: 'invitations_company_id_idx_1303a718',
        columns: ['company_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'invitations',
        index: 'invitations_email_idx_46df9cad',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'invitations',
        index: 'invitations_invited_by_idx_2ee9cf82',
        columns: ['invited_by'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'invitations',
        index: 'invitations_store_id_company_id_idx_3ea6f40f',
        columns: ['store_id', 'company_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_items',
        index: 'knowledge_items_archived_by_idx_d3250eff',
        columns: ['archived_by'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_items',
        index: 'knowledge_items_category_id_store_id_idx_b326d474',
        columns: ['category_id', 'store_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_items',
        index: 'knowledge_items_created_by_idx_e13bb8bf',
        columns: ['created_by'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_items',
        index: 'knowledge_items_current_version_id_id_idx_995f693f',
        columns: ['current_version_id', 'id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_items',
        index: 'knowledge_items_store_id_idx_e817cc5e',
        columns: ['store_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_sections',
        index: 'knowledge_sections_version_id_idx_2a6112e4',
        columns: ['version_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_versions',
        index: 'knowledge_versions_base_version_id_item_id_idx_a7c0608e',
        columns: ['base_version_id', 'item_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_versions',
        index: 'knowledge_versions_created_by_idx_e13bb8bf',
        columns: ['created_by'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_versions',
        index: 'knowledge_versions_item_id_idx_4b8ce5fb',
        columns: ['item_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_versions',
        index: 'knowledge_versions_one_active_15a62f5c',
        columns: ['item_id'],
        extras: { where: sql`status = 'active'`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'knowledge_versions',
        index: 'knowledge_versions_restored_from_version_id_item_id_id_2f3d2467',
        columns: ['restored_from_version_id', 'item_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'memberships',
        index: 'memberships_company_id_idx_1303a718',
        columns: ['company_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'memberships',
        index: 'memberships_one_owner_6755bc51',
        columns: ['user_id', 'company_id'],
        extras: { where: sql`store_id IS NULL`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'memberships',
        index: 'memberships_store_id_company_id_idx_3ea6f40f',
        columns: ['store_id', 'company_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'memberships',
        index: 'memberships_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'sessions',
        index: 'sessions_current_membership_id_idx_1c98db44',
        columns: ['current_membership_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'sessions',
        index: 'sessions_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stores',
        index: 'stores_company_id_idx_1303a718',
        columns: ['company_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'verifications',
        index: 'verifications_identifier_idx_79a0dbb3',
        columns: ['identifier'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'accounts',
        foreignKey: {
          name: 'accounts_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'categories',
        foreignKey: {
          name: 'categories_store_id_fkey',
          columns: ['store_id'],
          references: { schema: 'public', table: 'stores', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'invitations',
        foreignKey: {
          name: 'invitations_company_id_fkey',
          columns: ['company_id'],
          references: { schema: 'public', table: 'companies', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'invitations',
        foreignKey: {
          name: 'invitations_invited_by_fkey',
          columns: ['invited_by'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'invitations',
        foreignKey: {
          name: 'invitations_store_id_company_id_fkey',
          columns: ['store_id', 'company_id'],
          references: { schema: 'public', table: 'stores', columns: ['id', 'company_id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'knowledge_items',
        foreignKey: {
          name: 'knowledge_items_archived_by_fkey',
          columns: ['archived_by'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'knowledge_items',
        foreignKey: {
          name: 'knowledge_items_category_id_store_id_fkey',
          columns: ['category_id', 'store_id'],
          references: { schema: 'public', table: 'categories', columns: ['id', 'store_id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'knowledge_items',
        foreignKey: {
          name: 'knowledge_items_created_by_fkey',
          columns: ['created_by'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'knowledge_items',
        foreignKey: {
          name: 'knowledge_items_current_version_id_id_fkey',
          columns: ['current_version_id', 'id'],
          references: { schema: 'public', table: 'knowledge_versions', columns: ['id', 'item_id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'knowledge_items',
        foreignKey: {
          name: 'knowledge_items_store_id_fkey',
          columns: ['store_id'],
          references: { schema: 'public', table: 'stores', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'knowledge_sections',
        foreignKey: {
          name: 'knowledge_sections_version_id_fkey',
          columns: ['version_id'],
          references: { schema: 'public', table: 'knowledge_versions', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'knowledge_versions',
        foreignKey: {
          name: 'knowledge_versions_base_version_id_item_id_fkey',
          columns: ['base_version_id', 'item_id'],
          references: { schema: 'public', table: 'knowledge_versions', columns: ['id', 'item_id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'knowledge_versions',
        foreignKey: {
          name: 'knowledge_versions_created_by_fkey',
          columns: ['created_by'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'knowledge_versions',
        foreignKey: {
          name: 'knowledge_versions_item_id_fkey',
          columns: ['item_id'],
          references: { schema: 'public', table: 'knowledge_items', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'knowledge_versions',
        foreignKey: {
          name: 'knowledge_versions_restored_from_version_id_item_id_fkey',
          columns: ['restored_from_version_id', 'item_id'],
          references: { schema: 'public', table: 'knowledge_versions', columns: ['id', 'item_id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'memberships',
        foreignKey: {
          name: 'memberships_company_id_fkey',
          columns: ['company_id'],
          references: { schema: 'public', table: 'companies', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'memberships',
        foreignKey: {
          name: 'memberships_store_id_company_id_fkey',
          columns: ['store_id', 'company_id'],
          references: { schema: 'public', table: 'stores', columns: ['id', 'company_id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'memberships',
        foreignKey: {
          name: 'memberships_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'sessions',
        foreignKey: {
          name: 'sessions_current_membership_id_fkey',
          columns: ['current_membership_id'],
          references: { schema: 'public', table: 'memberships', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'sessions',
        foreignKey: {
          name: 'sessions_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stores',
        foreignKey: {
          name: 'stores_company_id_fkey',
          columns: ['company_id'],
          references: { schema: 'public', table: 'companies', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
