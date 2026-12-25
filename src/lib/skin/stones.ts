/**
 * Where each page's rock lies. Places are fractions of the garden, sizes
 * fractions of its shorter side; `wide` for a computer, `tall` for a phone.
 */
export interface Rock {
	id: string;
	wide: [x: number, y: number, r: number];
	tall: [x: number, y: number, r: number];
	/** Width against height, and how far it's turned. */
	flat: number;
	turn: number;
	seed: number;
}

export const rocks: Rock[] = [
	{
		id: 'posts',
		wide: [0.265, 0.35, 0.125],
		tall: [0.3, 0.17, 0.165],
		flat: 1.28,
		turn: -0.3,
		seed: 1.7
	},
	{
		id: 'works',
		wide: [0.415, 0.5, 0.072],
		tall: [0.76, 0.2, 0.115],
		flat: 1.1,
		turn: 0.5,
		seed: 4.2
	},
	{
		id: 'shows',
		wide: [0.585, 0.27, 0.098],
		tall: [0.7, 0.36, 0.145],
		flat: 1.45,
		turn: 0.15,
		seed: 7.9
	},
	{
		id: 'moods',
		wide: [0.7, 0.44, 0.05],
		tall: [0.24, 0.355, 0.08],
		flat: 1.05,
		turn: 0.9,
		seed: 2.6
	},
	{
		id: 'about',
		wide: [0.875, 0.3, 0.088],
		tall: [0.3, 0.515, 0.135],
		flat: 1.15,
		turn: -0.6,
		seed: 9.3
	},
	{
		id: 'notes',
		wide: [0.555, 0.69, 0.055],
		tall: [0.76, 0.53, 0.085],
		flat: 1.25,
		turn: 0.35,
		seed: 5.5
	},
	{
		id: 'messages',
		wide: [0.7, 0.745, 0.075],
		tall: [0.25, 0.675, 0.1],
		flat: 1.35,
		turn: -0.2,
		seed: 3.1
	},
	{
		id: 'setup',
		wide: [0.88, 0.7, 0.1],
		tall: [0.7, 0.69, 0.135],
		flat: 1.2,
		turn: 0.45,
		seed: 6.4
	},
	{
		id: 'books',
		wide: [0.1, 0.55, 0.056],
		tall: [0.26, 0.825, 0.085],
		flat: 1.12,
		turn: -0.8,
		seed: 8.6
	},
	{
		id: 'friends',
		wide: [0.43, 0.8, 0.044],
		tall: [0.72, 0.84, 0.075],
		flat: 1.3,
		turn: 0.1,
		seed: 0.8
	}
];
