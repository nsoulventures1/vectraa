export type PassportSpec = {
  id: string;
  label: string;
  widthMm: number;
  heightMm: number;
  verified: boolean;
  source: string;
  note: string;
};

export const PRINT_DPI = 300;

export const PASSPORT_SPECS: PassportSpec[] = [
  {
    id: 'india',
    label: 'India passport, 35 × 45 mm',
    widthMm: 35,
    heightMm: 45,
    verified: true,
    source: 'Passport Seva application instructions, passportindia.gov.in: colour photograph 4.5 cm × 3.5 cm, plain white background.',
    note: 'Passport Seva also publishes a digital size of 630 × 810 pixels for ICAO-style uploads. This tool crops to 35 × 45 mm. Use the KB resizer if a portal asks for a file size.',
  },
  {
    id: 'us',
    label: 'US passport, 2 × 2 in',
    widthMm: 50.8,
    heightMm: 50.8,
    verified: true,
    source: 'U.S. Department of State, travel.state.gov passport photo requirements: 2 × 2 inches (51 × 51 mm).',
    note: 'The State Department says the photo must be unedited, with the head 1 to 1⅜ inches from chin to crown. Cropping here does not replace those rules.',
  },
  {
    id: 'uk',
    label: 'UK passport, 35 × 45 mm',
    widthMm: 35,
    heightMm: 45,
    verified: true,
    source: 'GOV.UK passport photo requirements: printed photos 45 mm high by 35 mm wide.',
    note: 'GOV.UK says the face from crown to chin must be 29 to 34 mm, and the photo must not be altered by computer software. Check the current page before you apply.',
  },
  {
    id: 'canada',
    label: 'Canada passport, 50 × 70 mm',
    widthMm: 50,
    heightMm: 70,
    verified: true,
    source: 'Canada.ca passport photo requirements: 50 mm wide by 70 mm high, face 31 to 36 mm from chin to crown.',
    note: 'Canada.ca says photos must be taken by a commercial photographer and must not be edited. This crop is a layout aid, not a substitute for that rule.',
  },
  {
    id: 'schengen',
    label: 'Schengen visa, 35 × 45 mm',
    widthMm: 35,
    heightMm: 45,
    verified: false,
    source: 'Typical size stated by several Schengen missions, including the Czech Ministry of Foreign Affairs and the Embassy of Latvia: 35 × 45 mm.',
    note: 'Schengen missions do not all publish the same wording. Treat 35 × 45 mm as typical and confirm with the embassy where you apply.',
  },
];

export function pixelsFor(spec: PassportSpec, dpi = PRINT_DPI): { width: number; height: number } {
  return {
    width: Math.round((spec.widthMm / 25.4) * dpi),
    height: Math.round((spec.heightMm / 25.4) * dpi),
  };
}

export function passportSpec(id: string): PassportSpec {
  return PASSPORT_SPECS.find((spec) => spec.id === id) ?? PASSPORT_SPECS[0];
}
