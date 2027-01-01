import "server-only";
import { randomUUID } from "node:crypto";
import type { InStatement } from "@libsql/client";
import type { AddressFields } from "@/lib/account-validation";
import { all, one, transaction } from "./db";

export type Address = AddressFields & { id: string; isDefault: number };

export const MAX_ADDRESSES = 20;

const columns = `id, full_name AS fullName, phone, line1, line2, city, region, postal_code AS postalCode, country, is_default AS isDefault`;

export const listAddresses = (userId: string) =>
  all<Address>(`SELECT ${columns} FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC`, [userId]);

export const getAddress = (userId: string, id: string) =>
  one<Address>(`SELECT ${columns} FROM addresses WHERE user_id = ? AND id = ?`, [userId, id]);

const values = (a: AddressFields) => [a.fullName, a.phone, a.line1, a.line2, a.city, a.region, a.postalCode, a.country];

/** The first saved address becomes the default. */
export const insertAddress = (userId: string, address: AddressFields): InStatement => ({
  sql: `INSERT INTO addresses (id, user_id, full_name, phone, line1, line2, city, region, postal_code, country, is_default, created_at)
        SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOT EXISTS (SELECT 1 FROM addresses WHERE user_id = ?), ?
        WHERE (SELECT COUNT(*) FROM addresses WHERE user_id = ?) < ${MAX_ADDRESSES}`,
  args: [randomUUID(), userId, ...values(address), userId, Date.now(), userId],
});

export const updateAddress = (userId: string, id: string, address: AddressFields): InStatement => ({
  sql: `UPDATE addresses SET full_name = ?, phone = ?, line1 = ?, line2 = ?, city = ?, region = ?, postal_code = ?, country = ?
        WHERE user_id = ? AND id = ?`,
  args: [...values(address), userId, id],
});

export const makeDefault = (userId: string, id: string) =>
  transaction([
    {
      sql: `UPDATE addresses SET is_default = (id = ?2)
            WHERE user_id = ?1 AND EXISTS (SELECT 1 FROM addresses WHERE user_id = ?1 AND id = ?2)`,
      args: [userId, id],
    },
  ]);

/** If the default is removed, the newest remaining address takes over. */
export const removeAddress = (userId: string, id: string) =>
  transaction([
    { sql: "DELETE FROM addresses WHERE user_id = ? AND id = ?", args: [userId, id] },
    {
      sql: `UPDATE addresses SET is_default = 1
            WHERE id = (SELECT id FROM addresses WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 1)
              AND NOT EXISTS (SELECT 1 FROM addresses WHERE user_id = ?1 AND is_default = 1)`,
      args: [userId],
    },
  ]);
