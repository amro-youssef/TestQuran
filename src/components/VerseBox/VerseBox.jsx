/* eslint-disable eqeqeq */
import {React, useState, useEffect, useRef} from 'react';
import { Button } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import VolumeUp from '@mui/icons-material/VolumeUp';
import ArticleIcon from '@mui/icons-material/Article';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import ThumbDownOffAltIcon from '@mui/icons-material/ThumbDownOffAlt';
import ThumbDownAltIcon from '@mui/icons-material/ThumbDownAlt';
import PropTypes from 'prop-types';

import Verse from '../Verse/Verse.jsx';
import QuranPageDialog from '../QuranPageDialog/QuranPageDialog.jsx';
import ShortcutTooltip from '../ShortcutTooltip/ShortcutTooltip.jsx';
import { chapterName } from '../VerseSelector/selection.js';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts.js';
import './VerseBox.css';
import { useSettingsStore, selectDarkMode } from '../../store/useSettingsStore.js';
import { useQuranStore } from '../../store/useQuranStore.js';

const VerseBox = (props) => {
    let {verseText, readMorePressed, chapterNumber, verseNumber, viewVerseNumber,
         onViewVerseNumberChange, playAudio, versePlaying, showAudioButton, hideVerse, onReveal } = props;

    // on small screens the surah and verse number get their own line, as there's no room among the buttons
    const compact = useMediaQuery('(max-width:800px)');
    const verseReference = chapterNumber ? `${chapterNumber}:${verseNumber} ${chapterName(chapterNumber)}` : '';
    const darkMode = useSettingsStore(selectDarkMode);
    const [verse, setVerse] = useState(verseText);
    const [showImageDialog, setShowImageDialog] = useState(false);
    const [expandIcon, setExpandIcon] = useState(<ExpandMoreIcon />);
    const [expanded, setExpanded] = useState(false);
    const [verseStrength, setVerseStrength] = useState(null); // null, 'strong', or 'weak'

    const handleImageDialogOpen = () => {
        setShowImageDialog(true);
    };

    const handleImageDialogClose = () => {
        setShowImageDialog(false);
    };

    const toggleExpandIcon = () => {
        setExpanded(!expanded);
    }

    const expandButtonPressed = () => {
        readMorePressed();
        toggleExpandIcon();
    }

    // only the first verse on the page can be expanded, so only that one listens
    useKeyboardShortcuts({ e: verse && readMorePressed && expandButtonPressed });

    const onStrengthChange = (strength) => {
        setVerseStrength(verseStrength === strength ? null : strength)
        const updateVerse = useQuranStore.getState().updateVerse;
        if (strength === 'strong') {
            updateVerse(chapterNumber, verseNumber, "memorised");
        } else if (strength === 'weak') {
            updateVerse(chapterNumber, verseNumber, "needs_revision");
        }
    }


    useEffect(() => {
        if (expanded) {
            setExpandIcon(<ExpandLessIcon/>);
        }
        else {
            setExpandIcon(<ExpandMoreIcon/>);
        }
    }, [expanded])

    useEffect(() => {
        setVerse(verseText);
        setExpanded(false);
        setVerseStrength(null);
    }, [verseText])

    let divRef = useRef();
    // scrolls to make the verse playing in the centre of the screen
    useEffect(() => {
        if (isVersePlaying()) {
            const windowHeight = window.innerHeight;
            const componentHeight = divRef.current.clientHeight;
            const scrollAmount = divRef.current.offsetTop - (windowHeight - componentHeight) / 2;

            window.scrollTo({
            top: scrollAmount,
            behavior: 'smooth'
            });
        }
    }, [versePlaying])

    const isVersePlaying = () => {
        return versePlaying && versePlaying.chapterNumber == chapterNumber && versePlaying.verseNumber == verseNumber
    }

    return (
        <div ref={divRef} className={`verse-container ${isVersePlaying() ? 'selected': ''} ${darkMode ? 'dark' : 'light'}`}>
            <Verse hideVerse={hideVerse} onReveal={onReveal} chapterNumber={chapterNumber} verseNumber={verseNumber} />
            {compact && viewVerseNumber && <div className="verse-reference">{verseReference}</div>}
            <div className="verse-buttons">
                <div className="verse-buttons-start">
                    <Button
                        onClick={onViewVerseNumberChange}
                        id="verse-number"
                        aria-label={viewVerseNumber ? `Hide surah and verse number, ${verseReference}` : 'Show surah and verse number'}
                    >
                        {!viewVerseNumber ? <VisibilityIcon /> : compact ? <VisibilityOffIcon /> : verseReference}
                    </Button>
                    <Button
                        size="small"
                        id="strength-button"
                        aria-label="I know this verse"
                        aria-pressed={verseStrength === 'strong'}
                        onClick={() => onStrengthChange('strong')}
                    >
                        {verseStrength === 'strong' ? <ThumbUpAltIcon/> : <ThumbUpOffAltIcon/>}
                    </Button>
                    <Button
                        size="small"
                        id="weakness-button"
                        aria-label="This verse needs work"
                        aria-pressed={verseStrength === 'weak'}
                        onClick={() => onStrengthChange('weak')}
                    >
                        {verseStrength === 'weak' ? <ThumbDownAltIcon/> : <ThumbDownOffAltIcon/>}
                    </Button>
                </div>
                <div>
                    {verse && readMorePressed ? (
                        <ShortcutTooltip title="Show or hide the next verses (E)">
                        <Button
                            onClick={expandButtonPressed}
                            variant="outlined"
                            id="expand-button"
                            aria-label={expanded ? 'Hide the next verses' : 'Show the next verses'}
                        >
                            {expandIcon}
                        </Button>
                        </ShortcutTooltip>
                    ) : null}
                </div>
                <div className="verse-buttons-end">
                    {showAudioButton !== false && (
                        <Button id="audio" aria-label="Play this verse" onClick={() => playAudio(chapterNumber, verseNumber)}>
                            <VolumeUp/>
                        </Button>
                    )}
                    <Button aria-label="Show the mushaf page" onClick={handleImageDialogOpen}>
                        <ArticleIcon/>
                    </Button>
                </div>
            </div>
            <QuranPageDialog
                open={showImageDialog}
                onClose={handleImageDialogClose}
                chapterNumber={chapterNumber}
                verseNumber={verseNumber}
            />
        </div>
    )
}

VerseBox.propTypes = {
    verseText: PropTypes.string,
    readMorePressed: PropTypes.func,
    chapterNumber: PropTypes.number,
    verseNumber: PropTypes.number,
    viewVerseNumber: PropTypes.bool,
    onViewVerseNumberChange: PropTypes.func,
    playAudio: PropTypes.func,
    allowHideVerse: PropTypes.bool,
    versePlaying: PropTypes.oneOfType([PropTypes.bool, PropTypes.object]),
    showAudioButton: PropTypes.bool,
    hideVerse: PropTypes.bool,
    onReveal: PropTypes.func
}

export default VerseBox;