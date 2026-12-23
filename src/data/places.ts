import cesgs from '../assets/logos/cesgs.png';
import flyhigh from '../assets/logos/flyhigh.png';
import gmp from '../assets/logos/gmp.png';
import inosoft from '../assets/logos/inosoft.png';
import smk1 from '../assets/logos/smk1.png';
import upn from '../assets/logos/upnvjt.png';

export const places = {
	upn: { fullName: 'UPN “Veteran” Jatim', logo: upn },
	cesgs: { fullName: 'CESGS UNAIR', logo: cesgs },
	inosoft: { fullName: 'PT Inosoft Trans Sistem', logo: inosoft },
	flyhigh: { fullName: 'CV FlyHigh Sinergi', logo: flyhigh },
	gmp: { fullName: 'PT Graha Mutu Persada', logo: gmp },
	smk1: { fullName: 'SMK Negeri 1 Surabaya', logo: smk1 },
};

export type PlaceKey = keyof typeof places;
