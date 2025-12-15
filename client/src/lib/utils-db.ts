/**
 * Database utility functions for frontend
 * Handles ObjectId conversions and comparisons
 */

import type { ObjectId } from 'mongodb';

/**
 * Convert ObjectId to string for display/comparison
 */
export function idToString(id: ObjectId | string | number | null | undefined): string {
  if (!id) return '';
  if (typeof id === 'string') return id;
  if (typeof id === 'number') return id.toString();
  // ObjectId has toString() method
  return (id as any).toString();
}

/**
 * Compare two IDs (handles ObjectId, string, or number)
 */
export function idsEqual(
  id1: ObjectId | string | number | null | undefined,
  id2: ObjectId | string | number | null | undefined
): boolean {
  if (!id1 || !id2) return false;
  return idToString(id1) === idToString(id2);
}

/**
 * Get user initials from name
 */
export function getUserInitials(name: string | null | undefined): string {
  if (!name) return '??';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

/**
 * Format date for display
 */
export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Calculate days until due date
 */
export function daysUntilDue(dueDate: Date | string): number {
  const due = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
  const now = new Date();
  const diff = due.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Check if task is overdue
 */
export function isOverdue(dueDate: Date | string, status: string): boolean {
  if (status === 'completed') return false;
  return daysUntilDue(dueDate) < 0;
}
