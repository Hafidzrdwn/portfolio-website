import cesgs from '../assets/logos/cesgs.png';
import flyhigh from '../assets/logos/flyhigh.png';
import gmp from '../assets/logos/gmp.png';
import inosoft from '../assets/logos/inosoft.png';
import smk1 from '../assets/logos/smk1.png';
import upn from '../assets/logos/upnvjt.png';

// Unverified URLs, the user swaps in the real ones at the end.
export const places = {
	upn: { name: 'UPN “Veteran” Jatim', logo: upn, href: 'https://www.upnjatim.ac.id' },
	cesgs: { name: 'CESGS UNAIR', logo: cesgs, href: 'https://unair.ac.id' },
	inosoft: { name: 'Inosoft', logo: inosoft, href: 'https://www.inosoft.co.id' },
	flyhigh: { name: 'FlyHigh', logo: flyhigh, href: '#' },
	gmp: { name: 'Graha Mutu Persada', logo: gmp, href: '#' },
	smk1: { name: 'SMK Negeri 1 Surabaya', logo: smk1, href: 'https://www.smkn1-sby.sch.id' },
};

export type PlaceKey = keyof typeof places;
