import { categories } from '@/data/services';

const projectsShipped = '120+';
const clientRetention = '98%';
const specialisms = String(categories.length);

export const heroStats = [
	{ value: projectsShipped, label: 'Projects shipped' },
	{ value: clientRetention, label: 'Client retention' },
	{ value: '4.9/5', label: 'Average rating' },
];

export const homeStats = [
	{ value: projectsShipped, label: 'Projects shipped' },
	{ value: clientRetention, label: 'Client retention' },
	{ value: '3.4x', label: 'Average ROI' },
	{ value: specialisms, label: 'Specialisms' },
];

export const aboutStats = [
	{ value: '9+', label: 'Years building' },
	{ value: projectsShipped, label: 'Projects shipped' },
	{ value: clientRetention, label: 'Client retention' },
	{ value: specialisms, label: 'Specialisms' },
];
