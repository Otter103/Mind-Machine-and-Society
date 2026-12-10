export interface ExportDocument {
  title: string;
  units: ExportUnit[];
}

export interface ExportUnit {
  title: string;
  pages: ExportPage[];
}

export interface ExportPage {
  pageNumber?: number;
  title?: string;
  elements: ExportElement[];
}

export type ExportElement =
  | ExportHeading
  | ExportParagraph
  | ExportTable
  | ExportImage
  | ExportDebug;

  export interface ExportDebug {
  kind: 'debug';
  text: string;
}


export interface ExportHeading {
  kind: 'heading';
  level: 1 | 2 | 3 | 4;
  text: string;
}

export interface ExportParagraph {
  kind: 'paragraph';
  text: string;
}

export interface ExportTable {
  kind: 'table';
  headers: string[];
  rows: string[][];
}

export interface ExportImage {
  kind: 'image';
  imageId?: string;
  caption?: string;
}