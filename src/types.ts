export type ElementType = 'explanation' | 'table' | 'box' | 'list';

export interface ChapterElement {
  id: string;
  type: ElementType;
  title: string;
  content: any; // Markdown string for explanation/box, Array for table/list
}

export interface Chapter {
  id: string;
  title: string;
  language: 'korean' | 'chinese';
  elements: ChapterElement[];
}

export interface Book {
  title: string;
  chapters: Chapter[];
}
