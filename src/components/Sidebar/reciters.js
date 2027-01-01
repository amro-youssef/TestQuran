import data from '../../quran_data.json';

export const reciters = [...data.reciters].sort((a, b) => a.id - b.id);

export const reciterLabel = ({ reciter_name, style }) => style ? `${reciter_name} (${style})` : reciter_name;
