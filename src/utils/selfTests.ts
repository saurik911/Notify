import { normalizeNote } from './storage';
import { pickContent, sortNotes } from './helpers';
import type { Note } from '../types';

export function runSelfTests(): void {
    console.log('🧪 Running self-tests...');

    // Test 1: Normalization adds missing fields
    try {
        const partial = { id: 'test-1', translations: { en: { title: 'Test', content: 'Content' } } };
        const normalized = normalizeNote(partial);

        if (!normalized.tags || !Array.isArray(normalized.tags)) {
            throw new Error('Normalization failed: tags not added');
        }
        if (!normalized.accentColor) {
            throw new Error('Normalization failed: accentColor not added');
        }
        if (typeof normalized.isPinned !== 'boolean') {
            throw new Error('Normalization failed: isPinned not added');
        }
        if (typeof normalized.isFavorite !== 'boolean') {
            throw new Error('Normalization failed: isFavorite not added');
        }
        if (!normalized.createdAt || !normalized.updatedAt) {
            throw new Error('Normalization failed: timestamps not added');
        }

        console.log('✅ Test 1 passed: Normalization adds missing fields');
    } catch (error) {
        console.error('❌ Test 1 failed:', error);
    }

    // Test 2: pickContent fallback works
    try {
        const note: Note = normalizeNote({
            id: 'test-2',
            translations: {
                es: { title: 'Hola', content: 'Contenido' },
                fr: { title: 'Bonjour', content: 'Contenu' },
            },
        });

        // Request English (not available) - should fallback
        const result = pickContent(note, 'en');
        if (!result) {
            throw new Error('pickContent returned null');
        }
        if (!result.isFallback) {
            throw new Error('pickContent should have returned fallback');
        }
        if (!result.translation.title) {
            throw new Error('pickContent fallback has no title');
        }

        // Request Spanish (available) - should not fallback
        const result2 = pickContent(note, 'es');
        if (!result2) {
            throw new Error('pickContent returned null for available language');
        }
        if (result2.isFallback) {
            throw new Error('pickContent should not fallback for available language');
        }
        if (result2.translation.title !== 'Hola') {
            throw new Error('pickContent returned wrong translation');
        }

        console.log('✅ Test 2 passed: pickContent fallback works');
    } catch (error) {
        console.error('❌ Test 2 failed:', error);
    }

    // Test 3: Sorting (pinned first, favorites next)
    try {
        const notes: Note[] = [
            normalizeNote({ id: '1', translations: { en: { title: 'A', content: '' } }, isPinned: false, isFavorite: false, updatedAt: 100 }),
            normalizeNote({ id: '2', translations: { en: { title: 'B', content: '' } }, isPinned: false, isFavorite: true, updatedAt: 200 }),
            normalizeNote({ id: '3', translations: { en: { title: 'C', content: '' } }, isPinned: true, isFavorite: false, updatedAt: 50 }),
            normalizeNote({ id: '4', translations: { en: { title: 'D', content: '' } }, isPinned: true, isFavorite: true, updatedAt: 75 }),
        ];

        const sorted = sortNotes(notes, 'updated');

        // Expected order: pinned+favorite (4), pinned (3), favorite (2), regular (1)
        if (sorted[0].id !== '4') {
            throw new Error(`Expected pinned+favorite first, got ${sorted[0].id}`);
        }
        if (sorted[1].id !== '3') {
            throw new Error(`Expected pinned second, got ${sorted[1].id}`);
        }
        if (sorted[2].id !== '2') {
            throw new Error(`Expected favorite third, got ${sorted[2].id}`);
        }
        if (sorted[3].id !== '1') {
            throw new Error(`Expected regular last, got ${sorted[3].id}`);
        }

        console.log('✅ Test 3 passed: Sorting works (pinned → favorites → sort order)');
    } catch (error) {
        console.error('❌ Test 3 failed:', error);
    }

    // Test 4: Empty translations
    try {
        const note: Note = normalizeNote({
            id: 'test-4',
            translations: {},
        });

        const result = pickContent(note, 'en');
        if (result !== null) {
            throw new Error('pickContent should return null for empty translations');
        }

        console.log('✅ Test 4 passed: Empty translations handled correctly');
    } catch (error) {
        console.error('❌ Test 4 failed:', error);
    }

    console.log('🎉 Self-tests complete!');
}
