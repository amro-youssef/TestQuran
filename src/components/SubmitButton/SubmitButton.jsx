import { Button } from '@mui/material';
import React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import ShortcutTooltip from '../ShortcutTooltip/ShortcutTooltip.jsx';

const SubmitButton = ( {onClick, loading, disabled} ) => {

    return (
        <ShortcutTooltip title="New random verse (Enter)">
        <Button
            size="medium"
            variant="contained"
            onClick={onClick}
            disabled={loading || disabled}
            sx={{width: '120px', height: '48px', // Set the desired height
            minHeight: '48px',}}
        >
            {loading ? <CircularProgress width={32}/> : "Randomize"}
        </Button>
        </ShortcutTooltip>
    )
}

export default SubmitButton;