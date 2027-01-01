import {React, useState, useEffect, Suspense} from 'react';
import PropTypes from 'prop-types';
import { getV1PageNumber, getV2PageNumber } from '../../backend';
import { fontCache } from './fontCache';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useSettingsStore, selectDarkMode } from '../../store/useSettingsStore.js';
import { useKeyboardShortcuts, useShowShortcutHints } from '../../hooks/useKeyboardShortcuts.js';
import './Verse.css';

const Verse = ({ verseText, hideVerse, hideShortcut, chapterNumber, verseNumber }) => {
    // whether the user has shown or hidden this particular verse themselves; derived during render (not in an effect) so a new
    // verse in hide mode is never painted readable for a frame before the blur applies
    const [override, setOverride] = useState(null); // { verseText, hidden }
    const isContentHidden = override && override.verseText === verseText ? override.hidden : hideVerse === true;
    const showShortcutHints = useShowShortcutHints();
    // const [fontClass, setFontClass] = useState('');
    const isDark = useSettingsStore(selectDarkMode);
    const [fontFamily, setFontFamily] = useState('');
    const [style, setStyle] = useState({});
    const [isFontLoaded, setIsFontLoaded] = useState(false);

    const makeContentVisibile = () => {
        setOverride({ verseText, hidden: false });
    };

    useKeyboardShortcuts({
        h: hideShortcut && (() => setOverride({ verseText, hidden: !isContentHidden })),
    });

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

    // get the font file for v1 or v2 fonts
    useEffect(() => {
        const font = localStorage.getItem('selectedFont') || 'v1';
        
        const loadFont = async () => {
            setIsFontLoaded(false);
            try {
                await fontCache.init();

                if (font.includes('uthmani')) {
                    setFontFamily('uthmanic');
                    setStyle({ letterSpacing: '0px' });
                    setIsFontLoaded(true);
                } else {
                    const pageNumber = font === 'v1' ? 
                        await getV1PageNumber(chapterNumber, verseNumber) : 
                        await getV2PageNumber(chapterNumber, verseNumber);
                    
                    // const fontClass = `${font}_pg${pageNumber}`;
                    // setFontFamily(fontClass);

                    // const fontFace = new FontFace(fontClass, `url(/fonts/${font}/woff2/p${pageNumber}.woff2)`);
                    // await fontFace.load();
                    // document.fonts.add(fontFace);

                    const fontKey = `${font}_pg${pageNumber}`;
                    const fontUrl = `/fonts/${font}/woff2/p${pageNumber}.woff2`;

                    await fontCache.loadFont(fontKey, fontUrl);

                    setFontFamily(fontKey);

                    if (font === 'v1' && (pageNumber === 1 || pageNumber === 2)) {
                        setStyle ({ letterSpacing: '0px', fontSize: '1.3em' });
                    } else if (font === 'v1') {
                        setStyle({ fontSize: '1.1em', letterSpacing: '2px' });
                    } else {
                        setStyle({ letterSpacing: '0px', opacity: 1 })
                    }
                }
                // setIsFontLoaded(true);

                // Clear old fonts periodically
                fontCache.clearOldFonts();
            } catch (error) {
                console.error('Failed to load font:', error);
                // setIsFontLoaded(true); // Set to true to fall back to default font
            } finally {
                setIsFontLoaded(true);
            }
        };

        loadFont();
    }, [chapterNumber, verseNumber, verseText]);

    // switching hide mode applies to the current verse too, whatever was done to it before
    useEffect(() => {
        setOverride(null);
    }, [hideVerse]);

    if (!isFontLoaded) {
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
            <div className={`verseText`} style={{ fontFamily, ...style, opacity: isFontLoaded ? 1 : 0 }} dir="rtl" aria-hidden={isContentHidden}>
                {
                    fontFamily.includes('uthmani') ? processAyah(verseText) : (isFontLoaded ? verseText?.slice(0, -1) : '')
                }
            </div>
            {/* kept mounted so it can fade out as the verse is revealed */}
            {(hideVerse || override) && (
                <div className="reveal-hint" dir="ltr" aria-hidden={!isContentHidden}>
                    <VisibilityIcon sx={{ fontSize: 18 }} />
                    <span>Tap to reveal{hideShortcut && showShortcutHints && ' (H)'}</span>
                </div>
            )}
        </div>
    )
}

Verse.propTypes = {
    verseText: PropTypes.string,
    hideVerse: PropTypes.bool,
    hideShortcut: PropTypes.bool
}

export default Verse;