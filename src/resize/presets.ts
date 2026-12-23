export type ResizePreset = {
  id: string;
  label: string;
  kind: 'photo' | 'signature';
  minKb: number;
  maxKb: number;
  width?: number;
  height?: number;
  format: 'image/jpeg';
  source: string;
  note: string;
  verified: boolean;
};

export const RESIZE_PRESETS: ResizePreset[] = [
  {
    id: 'ssc-signature',
    label: 'SSC signature',
    kind: 'signature',
    minKb: 10,
    maxKb: 20,
    format: 'image/jpeg',
    source: 'SSC CGL 2026 notice, paragraph 9.6, ssc.gov.in, 21 May 2026',
    note: 'JPEG, 10 to 20 KB. The notice says about 6.0 cm × 2.0 cm. It gives no pixel size, and the annexure says about 4.0 cm × 2.0 cm. SSC CGL 2026 captures the photograph live, so this preset is for the signature upload.',
    verified: true,
  },
  {
    id: 'ibps-photo',
    label: 'IBPS photo',
    kind: 'photo',
    minKb: 20,
    maxKb: 50,
    width: 200,
    height: 230,
    format: 'image/jpeg',
    source: 'IBPS CRP PO/MT-XVI notification, Annexure III, ibps.in, 1 July 2026',
    note: 'Photograph 4.5 cm × 3.5 cm, 20–50 KB, dimensions 200 × 230 pixels preferred.',
    verified: true,
  },
  {
    id: 'ibps-signature',
    label: 'IBPS signature',
    kind: 'signature',
    minKb: 10,
    maxKb: 20,
    width: 140,
    height: 60,
    format: 'image/jpeg',
    source: 'IBPS CRP PO/MT-XVI notification, Annexure III, ibps.in, 1 July 2026',
    note: 'Signature 10–20 KB, dimensions 140 × 60 pixels preferred. Sign in black ink, not in capital letters.',
    verified: true,
  },
  {
    id: 'upsc-photo',
    label: 'UPSC photo',
    kind: 'photo',
    minKb: 20,
    maxKb: 200,
    format: 'image/jpeg',
    source: 'UPSC instructions for uploading photo and signature, upsconline.nic.in',
    note: 'JPG named photo, 20 KB to 200 KB, plain white background, face covering about 75% of the frame. The current instruction sheet does not set a pixel size.',
    verified: true,
  },
  {
    id: 'upsc-signature',
    label: 'UPSC signature',
    kind: 'signature',
    minKb: 20,
    maxKb: 100,
    width: 400,
    height: 400,
    format: 'image/jpeg',
    source: 'UPSC instructions for uploading photo and signature, upsconline.nic.in',
    note: 'JPG named signature, 20 KB to 100 KB, image dimensions 350 to 500 pixels. The 400 × 400 size is inside that range; the notice does not require a square.',
    verified: true,
  },
  {
    id: 'neet-photo',
    label: 'NEET photo',
    kind: 'photo',
    minKb: 10,
    maxKb: 200,
    format: 'image/jpeg',
    source: 'NTA NEET (UG) 2026 Information Bulletin, nta.gov.in',
    note: 'JPG/JPEG, 10 KB to 200 KB, passport size, white background, about 80% face visible. The bulletin sets no pixel size.',
    verified: true,
  },
  {
    id: 'neet-signature',
    label: 'NEET signature',
    kind: 'signature',
    minKb: 10,
    maxKb: 100,
    format: 'image/jpeg',
    source: 'NTA NEET (UG) 2026 Information Bulletin, nta.gov.in',
    note: 'JPG/JPEG, 10 KB to 100 KB. The bulletin sets no pixel size.',
    verified: true,
  },
  {
    id: 'passport-photo',
    label: 'Passport photo',
    kind: 'photo',
    minKb: 10,
    maxKb: 250,
    width: 630,
    height: 810,
    format: 'image/jpeg',
    source: 'Passport Seva ICAO photograph guidelines, 630×810 pixels; embassy notices cap the file at 250 KB',
    note: '630 × 810 pixels, white background, maximum 250 KB. Official guidelines also say the photograph should not be altered by software. Use this preset only when the portal asks for that pixel size.',
    verified: true,
  },
];

export function presetById(id: string): ResizePreset | undefined {
  return RESIZE_PRESETS.find((preset) => preset.id === id);
}
