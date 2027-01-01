import {React, useState, useEffect, Suspense} from 'react';
import PropTypes from 'prop-types';
import { getV1PageNumber, getV2PageNumber, getVerseText, getVerseV1Glyph, getVerseV2Glyph } from '../../backend';
import { fontCache } from './fontCache';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useSettingsStore, selectDarkMode } from '../../store/useSettingsStore.js';
import './Verse.css';

const Verse = ({ verseText, hideVerse, chapterNumber, verseNumber }) => {
    // which verse the user has revealed; derived during render (not in an effect) so a new
    // verse in hide mode is never painted readable for a frame before the blur applies
    const [revealedVerse, setRevealedVerse] = useState(null);
    const isContentHidden = hideVerse === true && revealedVerse !== verseText;
    const isDark = useSettingsStore(selectDarkMode);
    const font = useSettingsStore((state) => state.font);
    const [shown, setShown] = useState(null); // { chapterNumber, verseNumber, text, fontFamily, style }

    const makeContentVisibile = () => {
        setRevealedVerse(verseText);
    };

    // credit to https://github.com/AShaaban0109/QuranType for this function
    function processAyah(ayah) {
        if (!ayah || ayah === "") {
            return ayah;
        }
    
        // handle iqlab. 
        ayah = ayah.replace(/\u064B\u06E2/g, '\u064E\u06E2'); // fathateen then meen, to fatha then meen.
        ayah = ayah.replace(/\u064C\u06E2/g, '\u064F\u06E2'); // dammateen then meen, to damma then meen.
        ayah = ayah.replace(/\u064D\u06ED/g, '\u0650\u06ED'); // kasrateen then meen, to kasra then meen.
    
        return ayah
    }

    // load the verse in the chosen font. The text and its font are kept together because v1/v2 text is
    // glyph codes that only read correctly in their own page's font
    useEffect(() => {
        if (!chapterNumber || !verseNumber) return;
        let cancelled = false;

        const loadGlyphVerse = async () => {
            await fontCache.init();
            const pageNumber = font === 'v1' ?
                await getV1PageNumber(chapterNumber, verseNumber) :
                await getV2PageNumber(chapterNumber, verseNumber);
            const fontFamily = `${font}_pg${pageNumber}`;
            await fontCache.loadFont(fontFamily, `/fonts/${font}/woff2/p${pageNumber}.woff2`);
            // Clear old fonts periodically
            fontCache.clearOldFonts();

            const glyphs = font === 'v1' ?
                await getVerseV1Glyph(chapterNumber, verseNumber) :
                await getVerseV2Glyph(chapterNumber, verseNumber);
            let style = { letterSpacing: '0px' };
            if (font === 'v1') {
                style = pageNumber <= 2 ?
                    { letterSpacing: '0px', fontSize: '1.3em' } :
                    { letterSpacing: '2px', fontSize: '1.1em' };
            }
            return { text: glyphs?.slice(0, -1), fontFamily, style }; // the last glyph is the verse number
        };

        const loadUthmaniVerse = async () => ({
            text: processAyah(await getVerseText(chapterNumber, verseNumber)),
            fontFamily: 'uthmanic',
            style: { letterSpacing: '0px' },
        });

        const load = async () => {
            let loaded;
            try {
                loaded = font === 'uthmani' ? await loadUthmaniVerse() : await loadGlyphVerse();
            } catch (error) {
                console.error('Failed to load font, using the Uthmani font instead:', error);
                loaded = await loadUthmaniVerse();
            }
            if (!cancelled) setShown({ ...loaded, chapterNumber, verseNumber });
        };

        load();
        return () => { cancelled = true; };
    }, [chapterNumber, verseNumber, font]);

    // switching hide mode back on hides the current verse again
    useEffect(() => {
        if (hideVerse) setRevealedVerse(null);
    }, [hideVerse]);

    // a font change keeps the verse in its old font until the new one is ready
    if (!shown || shown.chapterNumber !== chapterNumber || shown.verseNumber !== verseNumber) {
        return <div >Loading...</div>;
    }

    const onKeyDown = (event) => {
        if (isContentHidden && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            makeContentVisibile();
        }
    };

    return (
        <div 
            dir="rtl" 
            className={`verse ${isContentHidden ? 'verse-hidden' : ''} ${isDark ? 'verse-on-dark' : 'verse-on-light'}`} 
            onClick={makeContentVisibile}
            onKeyDown={onKeyDown}
            role={isContentHidden ? 'button' : undefined}
            tabIndex={isContentHidden ? 0 : undefined}
            aria-label={isContentHidden ? 'Hidden verse, tap to reveal' : undefined}
        >
            <div className={`verseText`} style={{ fontFamily: shown.fontFamily, ...shown.style }} dir="rtl" aria-hidden={isContentHidden}>
                {shown.text}
            </div>
            {/* kept mounted so it can fade out as the verse is revealed */}
            {hideVerse && (
                <div className="reveal-hint" dir="ltr" aria-hidden={!isContentHidden}>
                    <VisibilityIcon sx={{ fontSize: 18 }} />
                    <span>Tap to reveal</span>
                </div>
            )}
        </div>
    )
}

Verse.propTypes = {
    verseText: PropTypes.string,
    hideVerse: PropTypes.bool
}

export default Verse;