import './styles.css';
import { renderDashboard } from './dashboard';
import { localMonth } from './revenue';
import { generateInvoices } from './seed';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Missing #app element in index.html');

renderDashboard(root, { invoices: generateInvoices(), endMonth: localMonth(new Date()) });
