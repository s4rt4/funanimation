// script.js (replace)
let currentPlaying = null;
let animations = {};

const vehicles = document.querySelectorAll('.vehicle');

vehicles.forEach(vehicle => {
  const color = vehicle.dataset.color || '#666';
  const track = vehicle.querySelector('.track');
  const playBtn = vehicle.querySelector('.play');
  const stopBtn = vehicle.querySelector('.stop');

  // set warna track + tombol sesuai data-color
  track.style.background = color;
  playBtn.style.background = color;
  stopBtn.style.background = color;

  // handler
  playBtn.addEventListener('click', () => playVehicle(vehicle.id));
  stopBtn.addEventListener('click', () => stopVehicle(vehicle.id));
});

function playVehicle(id) {
  // jika sudah ada yang jalan selain id, hentikan dulu
  if (currentPlaying && currentPlaying !== id) {
    stopVehicle(currentPlaying);
  }
  // jika sudah jalan (play ditekan ulang), abaikan
  if (currentPlaying === id) return;

  const vehicle = document.getElementById(id);
  if (!vehicle) return;

  const car = vehicle.querySelector('.car');                 // element yang digerakkan (left)
  const carInner = vehicle.querySelector('.car-inner');     // element yang diguncang
  const audio = vehicle.querySelector('audio');
  const track = vehicle.querySelector('.track');

  // ukuran
  const trackWidth = Math.max(0, track.clientWidth);
  const carWidth = Math.max(0, car.offsetWidth);

  let pos = 0;
  let direction = 1; // 1 = kanan, -1 = kiri
  const speed = 2;   // px per frame (ubah kalau mau cepat)

  function animate() {
    pos += direction * speed;
    // batas kanan
    if (pos + carWidth >= trackWidth) {
      pos = Math.max(0, trackWidth - carWidth);
      direction = -1;
      car.style.transform = 'scaleX(-1)';
    }
    // batas kiri
    if (pos <= 0) {
      pos = 0;
      direction = 1;
      car.style.transform = 'scaleX(1)';
    }

    car.style.left = pos + 'px';
    animations[id] = requestAnimationFrame(animate);
  }

  // start audio (loop sudah ada di HTML), play returns promise - ignore rejection for autoplay policy
  audio.currentTime = 0;
  audio.loop = true;
  audio.play().catch(() => { /* autoplay blocked until user gesture; user already clicked Play so should be fine */ });

  // track glow (use computed background color to match)
  track.classList.add('active-track');
  const trackColor = window.getComputedStyle(track).backgroundColor || 'rgba(255,255,255,0.8)';
  track.style.boxShadow = `0 0 20px 6px ${trackColor}`;

  // start vibration on inner wrapper
  if (carInner) carInner.classList.add('vibrating');

  animate();
  currentPlaying = id;
}

function stopVehicle(id) {
  // accept either element id or element
  const vehicle = (typeof id === 'string') ? document.getElementById(id) : id;
  if (!vehicle) return;

  const car = vehicle.querySelector('.car');
  const carInner = vehicle.querySelector('.car-inner');
  const audio = vehicle.querySelector('audio');
  const track = vehicle.querySelector('.track');

  // cancel animation frame
  if (animations[vehicle.id]) {
    cancelAnimationFrame(animations[vehicle.id]);
    animations[vehicle.id] = null;
  }

  // stop audio
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }

  // remove glow
  if (track) {
    track.classList.remove('active-track');
    track.style.boxShadow = 'none';
  }

  // remove vibration
  if (carInner) carInner.classList.remove('vibrating');

  // reset position & flip
  if (car) {
    car.style.left = '0px';
    car.style.transform = 'scaleX(1)';
  }

  if (currentPlaying === vehicle.id) currentPlaying = null;
}
