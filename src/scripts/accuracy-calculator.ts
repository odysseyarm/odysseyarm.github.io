// Starts the accuracy calculator (tools/accuracy, built into public/accuracy) once its canvas
// comes near the screen, and loads a table row into it when the row's button is pressed.
// Markup comes from src/lib/markdown-accuracy.mjs.

type Calculator = {
	default: () => Promise<unknown>;
	start: (canvas: HTMLCanvasElement, row: string, dark: boolean) => Promise<void>;
	show_row: (row: string) => void;
};

const figure = document.querySelector<HTMLElement>('.accuracy-calculator');
const canvas = figure?.querySelector('canvas');
let loading: Promise<Calculator | undefined> | undefined;

function load(row: string) {
	loading ??= import(/* @vite-ignore */ `${location.origin}/accuracy/odyssey_accuracy.js`)
		.then(async (calculator: Calculator) => {
			await calculator.default();
			const dark = document.documentElement.dataset.theme !== 'light';
			await calculator.start(canvas!, row, dark);
			return calculator;
		})
		.catch(() => {
			canvas!.hidden = true;
			figure!.querySelector('.accuracy-calculator-note')?.removeAttribute('hidden');
			return undefined;
		});
	return loading;
}

if (figure && canvas) {
	const observer = new IntersectionObserver(
		(entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				observer.disconnect();
				void load(canvas.dataset.row!);
			}
		},
		{ rootMargin: '400px 0px' },
	);
	observer.observe(canvas);

	for (const button of document.querySelectorAll<HTMLButtonElement>('[data-accuracy-row]')) {
		button.addEventListener('click', async () => {
			const row = button.dataset.accuracyRow!;
			const calculator = await load(row);
			calculator?.show_row(row);
			figure.scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	}
}

export {};
