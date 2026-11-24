export type ProjectMetric = { value: string; label: string };

export type ProjectTestimonial = { quote: string; name: string; role: string };

export type ProjectTimelineStep = {
	phase: string;
	duration: string;
	detail: string;
};

/** A published case study, shaped for the public work pages. */
export type Project = {
	id: string;
	slug: string;
	client: string;
	title: string;
	category: string;
	year: string;
	summary: string;
	result: string;
	liveUrl: string | null;
	image: string;
	imageAlt: string | null;
	gallery: string[];
	services: string[];
	challenge: string;
	approach: string;
	outcome: string;
	metrics: ProjectMetric[];
	testimonial: ProjectTestimonial | null;
	homeDescription: string | null;
	featured: boolean;
	updatedAt: string;
};

/** The extra detail content rendered below a case study's story. */
export type ProjectExtra = {
	gallery: string[];
	deliverables: string[];
	technologies: string[];
	timeline: ProjectTimelineStep[];
};

/** Minimal shape used by the sitemap, llms.txt and the AI chat reference. */
export type SeoProject = {
	slug: string;
	client: string;
	title: string;
	year: string;
	services: string[];
	summary: string;
	result: string;
	image: string;
	challenge: string;
	approach: string;
	outcome: string;
	updatedAt: string;
	metrics: ProjectMetric[];
	testimonial: ProjectTestimonial | null;
};
