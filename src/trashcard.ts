import { version } from '../package.json';

// eslint-disable-next-line no-console
console.info(`%c🗑️ TrashCard Plus ${version}`, 'background-color: #ef5350; color: #ffffff');

export { TrashCard } from './cards/trash-card/trash-card';

export { TrashCardBadge } from './badges/trash-card-badge';
