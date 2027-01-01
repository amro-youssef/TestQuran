import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Slider from '@mui/material/Slider';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import BarChartIcon from '@mui/icons-material/BarChart';
import CheckIcon from '@mui/icons-material/Check';
import ChecklistIcon from '@mui/icons-material/Checklist';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import MenuIcon from '@mui/icons-material/Menu';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ReciterDialog from './ReciterDialog.jsx';
import useReciterPreview from './useReciterPreview.js';
import { reciters, reciterLabel } from './reciters.js';
import themes from '../../themes.js';
import { useSettingsStore } from '../../store/useSettingsStore.js';
import ShortcutsDialog from '../../dialogs/ShortcutsDialog/ShortcutsDialog.jsx';
import { useKeyboardShortcuts, useShowShortcutHints } from '../../hooks/useKeyboardShortcuts.js';
import './Sidebar.css';

const FONTS = {
  v1: 'King Fahad Complex V1',
  v2: 'King Fahad Complex V2',
  uthmani: 'QPC Uthmani Hafs',
};

const RANDOMIZE_HINTS = {
  byPage: 'Every page is equally likely to come up.',
  byVerse: 'Every verse is equally likely, so pages with more verses come up more often.',
};

const Section = ({ title, children }) => (
  <section className="sidebar-section">
    <h2>{title}</h2>
    {children}
  </section>
);

const SwitchRow = ({ label, checked, onChange }) => (
  <label className="sidebar-row">
    <span className="sidebar-label">{label}</span>
    <Switch checked={checked} onChange={(event) => onChange(event.target.checked)} edge="end" />
  </label>
);

/** A row of mutually exclusive choices: options is { value: label } */
const Choice = ({ label, value, onChange, options }) => (
  <ToggleButtonGroup
    className="sidebar-choice"
    size="small"
    fullWidth
    exclusive
    color="primary"
    value={value}
    onChange={(event, next) => next !== null && onChange(next)}
    aria-label={label}
  >
    {Object.entries(options).map(([key, text]) => <ToggleButton key={key} value={key}>{text}</ToggleButton>)}
  </ToggleButtonGroup>
);

export default function Sidebar({ onNewTest, themeColor, changeThemeColor }) {
  const [open, setOpen] = useState(false);
  const [recitersOpen, setRecitersOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const showShortcutHints = useShowShortcutHints();
  const [fontAnchor, setFontAnchor] = useState(null);
  const { pathname } = useLocation();
  const preview = useReciterPreview();
  const settings = useSettingsStore();
  const reciter = reciters.find((r) => r.id === settings.reciterId) ?? reciters[0];

  useKeyboardShortcuts({ '?': () => setShortcutsOpen(true) });

  const close = () => setOpen(false);

  const pageLink = (to, label, Icon) => (
    <Link to={to} onClick={close} className="sidebar-link" aria-current={pathname === to ? 'page' : undefined}>
      <Icon />{label}
    </Link>
  );

  return (
    <>
      <IconButton color="primary" onClick={() => setOpen(true)} aria-label="Menu and settings" sx={{ ml: 1 }}>
        <MenuIcon />
      </IconButton>
      <SwipeableDrawer
        anchor="right"
        open={open}
        onClose={close}
        onOpen={() => setOpen(true)}
        PaperProps={{ className: 'sidebar', role: 'dialog', 'aria-label': 'Menu and settings' }}
      >
        <div className="sidebar-header">
          <span>Test Quran</span>
          <IconButton onClick={close} aria-label="Close menu" edge="end"><CloseIcon /></IconButton>
        </div>

        <nav aria-label="Pages">
          {pageLink('/', 'Practice', MenuBookIcon)}
          <button type="button" className="sidebar-link" onClick={() => { close(); onNewTest(); }}>
            <ChecklistIcon />New test
          </button>
          {pageLink('/testresults', 'Results', BarChartIcon)}
        </nav>

        <Section title="Listening">
          <div className="sidebar-row">
            <button type="button" className="sidebar-open" onClick={() => setRecitersOpen(true)}>
              <span className="sidebar-label">Reciter<small>{reciterLabel(reciter)}</small></span>
              <ChevronRightIcon />
            </button>
          </div>
          <SwitchRow label="Play each new verse" checked={settings.autoPlayAudio} onChange={settings.setAutoPlayAudio} />
          <SwitchRow label="Carry on to the next verse" checked={settings.continuePlayingAudio} onChange={settings.setContinuePlayingAudio} />
        </Section>

        <Section title="Reading">
          <SwitchRow label="Hide verse until tapped" checked={settings.hideVerse} onChange={settings.setHideVerse} />
          <div className="sidebar-row">
            <button type="button" className="sidebar-open" aria-haspopup="menu" onClick={(event) => setFontAnchor(event.currentTarget)}>
              <span className="sidebar-label">Font<small>{FONTS[settings.font]}</small></span>
              <ChevronRightIcon />
            </button>
          </div>
          <div className="sidebar-row">
            <span className="sidebar-label">Text size</span>
            <span className="sidebar-size" aria-hidden="true">A</span>
            <Slider size="small" min={1} max={5} step={1} marks value={settings.textSize}
              onChange={(event, size) => settings.setTextSize(size)} aria-label="Text size" sx={{ width: 120 }} />
            <span className="sidebar-size large" aria-hidden="true">A</span>
          </div>
        </Section>

        <Section title="Picking verses">
          <Choice label="Picking verses" value={settings.randomizeMode} onChange={settings.setRandomizeMode}
            options={{ byPage: 'Even by page', byVerse: 'Any verse' }} />
          <small>{RANDOMIZE_HINTS[settings.randomizeMode]}</small>
        </Section>

        <Section title="Appearance">
          <Choice label="Theme" value={settings.themeMode} onChange={settings.setThemeMode}
            options={{ system: 'System', light: 'Light', dark: 'Dark' }} />
          <div className="sidebar-colours" role="group" aria-label="Theme colour">
            {Object.entries(themes).map(([key, theme]) => (
              <button key={key} type="button" title={theme.label} aria-label={theme.label} aria-pressed={themeColor === key}
                style={{ backgroundColor: theme.swatch }} onClick={() => changeThemeColor(key)}>
                {themeColor === key && <CheckIcon fontSize="small" />}
              </button>
            ))}
          </div>
        </Section>

        <footer className="sidebar-footer">
          <Link to="/about" onClick={close}>About</Link>
          <a href="https://forms.gle/o4oxGsqGaBUqaWqi8" target="_blank" rel="noreferrer">Send feedback</a>
          {showShortcutHints && <button type="button" onClick={() => setShortcutsOpen(true)}>Keyboard shortcuts</button>}
        </footer>
      </SwipeableDrawer>

      <Menu anchorEl={fontAnchor} open={!!fontAnchor} onClose={() => setFontAnchor(null)}>
        {Object.entries(FONTS).map(([key, name]) => (
          <MenuItem key={key} selected={settings.font === key} onClick={() => { settings.setFont(key); setFontAnchor(null); }}>
            {name}
          </MenuItem>
        ))}
      </Menu>
      <ReciterDialog open={recitersOpen} onClose={() => { preview.stop(); setRecitersOpen(false); }}
        reciters={reciters} value={reciter.id} onChange={settings.setReciterId} preview={preview} />
      <ShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </>
  );
}
