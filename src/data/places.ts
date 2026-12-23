import cesgs from '../assets/logos/cesgs.webp';
import flyhigh from '../assets/logos/flyhigh.webp';
import gmp from '../assets/logos/gmp.webp';
import inosoft from '../assets/logos/inosoft.webp';
import smk1 from '../assets/logos/smk1.webp';
import upn from '../assets/logos/upnvjt.webp';

export const places = {
	upn: { fullName: 'UPN “Veteran” Jatim', logo: upn },
	cesgs: { fullName: 'CESGS UNAIR', logo: cesgs },
	inosoft: { fullName: 'PT Inosoft Trans Sistem', logo: inosoft },
	flyhigh: { fullName: 'CV FlyHigh Sinergi', logo: flyhigh },
	gmp: { fullName: 'PT Graha Mutu Persada', logo: gmp },
	smk1: { fullName: 'SMK Negeri 1 Surabaya', logo: smk1 },
};

export type PlaceKey = keyof typeof places;
