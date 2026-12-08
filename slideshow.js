const slides = [
  { file: 'WhatsApp Image 2026-12-08 at 10.51.11 AM.jpeg', label: 'Pink nurse' },
  { file: 'WhatsApp Image 2026-12-08 at 10.51.12 AM (1).jpeg', label: 'Astronaut' },
  { file: 'WhatsApp Image 2026-12-08 at 10.51.12 AM.jpeg', label: 'Christmas tree' },
  { file: 'WhatsApp Image 2026-12-08 at 11.24.30 AM (1).jpeg', label: 'Green flag' },
  { file: 'WhatsApp Image 2026-12-08 at 11.24.30 AM.jpeg', label: 'Man wearing blue LED glasses', position: '50% 38%' },
];

const slideInterval = 2800;
const frame = document.querySelector('.image-frame');
const page = document.documentElement;

async function loadSlide({ file, label, position }) {
  const image = new Image();
  image.className = 'slide';
  image.alt = '';
  if (position) image.style.objectPosition = position;
  image.src = file;

  try {
    await image.decode();
    return { image, label };
  } catch {
    return null;
  }
}

async function animateSlide(image, animationClass) {
  image.classList.add(animationClass);
  frame.append(image);
  await Promise.allSettled(image.getAnimations().map(animation => animation.finished));
  image.classList.remove(animationClass);
}

function waitForSlideInterval() {
  return new Promise(resolve => setTimeout(resolve, slideInterval));
}

async function runSlideshow() {
  const loading = slides.map(loadSlide);
  let firstSlide;

  for (const pendingSlide of loading) {
    firstSlide = await pendingSlide;
    if (firstSlide) break;
  }

  if (!firstSlide) {
    page.classList.remove('is-opening');
    return;
  }

  frame.setAttribute('role', 'img');
  frame.setAttribute('aria-label', firstSlide.label);
  await animateSlide(firstSlide.image, 'slide-opening');
  page.classList.replace('is-opening', 'opening-complete');

  const availableSlides = (await Promise.all(loading)).filter(Boolean);
  if (availableSlides.length < 2) return;

  let currentIndex = 0;
  await waitForSlideInterval();

  while (true) {
    const nextIndex = (currentIndex + 1) % availableSlides.length;
    const nextSlide = availableSlides[nextIndex];
    const interval = waitForSlideInterval();
    await animateSlide(nextSlide.image, 'slide-incoming');
    availableSlides[currentIndex].image.remove();
    frame.setAttribute('aria-label', nextSlide.label);
    currentIndex = nextIndex;
    await interval;
  }
}

page.classList.add('is-opening');
runSlideshow();
