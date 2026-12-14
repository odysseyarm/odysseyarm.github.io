// <guide-animation> plays a Lottie animation from public/animations in place
// of its still picture (the <img> inside it). The player is only downloaded on
// pages that have an animation, once one comes near the screen. Readers who
// ask for reduced motion, and browsers without JavaScript, keep the still.
// Markup comes from src/lib/markdown-animations.mjs.

type Player = import('lottie-web').AnimationItem;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';

class GuideAnimation extends HTMLElement {
	#player?: Player;
	#observer?: IntersectionObserver;
	#visible = false;
	#pausedByReader = false;
	#button?: HTMLButtonElement;

	connectedCallback() {
		reducedMotion.addEventListener('change', this.#onMotionChange);
		if (reducedMotion.matches) return;
		this.#watch();
	}

	disconnectedCallback() {
		reducedMotion.removeEventListener('change', this.#onMotionChange);
		this.#observer?.disconnect();
		this.#player?.destroy();
	}

	#onMotionChange = () => {
		if (reducedMotion.matches) {
			this.#stop();
		} else if (!this.#observer) {
			this.#watch();
		}
	};

	#watch() {
		this.#observer = new IntersectionObserver(
			([entry]) => {
				this.#visible = entry.isIntersecting;
				if (this.#visible && !this.#player) this.#load();
				this.#sync();
			},
			{ rootMargin: '200px 0px' },
		);
		this.#observer.observe(this);
	}

	async #load() {
		const src = this.dataset.src;
		if (!src) return;
		try {
			const { default: lottie } = await import('lottie-web/build/player/lottie_light');
			if (reducedMotion.matches || !this.isConnected) return;
			const stage = document.createElement('div');
			stage.className = 'guide-animation-stage';
			stage.setAttribute('aria-hidden', 'true');
			this.append(stage);
			const player = lottie.loadAnimation({
				container: stage,
				renderer: 'svg',
				loop: true,
				autoplay: false,
				path: src,
				rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
			});
			this.#player = player;
			player.addEventListener('DOMLoaded', () => {
				this.classList.add('is-playing');
				this.#addButton();
				this.#sync();
			});
			player.addEventListener('data_failed', () => this.#stop());
		} catch {
			// The still picture stays.
		}
	}

	#addButton() {
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'guide-animation-toggle';
		button.addEventListener('click', () => {
			this.#pausedByReader = !this.#pausedByReader;
			this.#sync();
		});
		this.#button = button;
		this.append(button);
	}

	#sync() {
		const player = this.#player;
		if (!player || !this.#button) return;
		const play = this.#visible && !this.#pausedByReader;
		if (play) player.play();
		else player.pause();
		this.#button.innerHTML = this.#pausedByReader ? PLAY : PAUSE;
		this.#button.setAttribute('aria-label', this.#pausedByReader ? 'Play animation' : 'Pause animation');
	}

	#stop() {
		this.#observer?.disconnect();
		this.#observer = undefined;
		this.#player?.destroy();
		this.#player = undefined;
		this.#button?.remove();
		this.#button = undefined;
		this.querySelector('.guide-animation-stage')?.remove();
		this.classList.remove('is-playing');
	}
}

if (!customElements.get('guide-animation')) customElements.define('guide-animation', GuideAnimation);

export {};
