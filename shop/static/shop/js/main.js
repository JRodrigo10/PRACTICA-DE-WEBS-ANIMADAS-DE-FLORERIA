(function () {
  'use strict';

  var navToggle = document.querySelector('.nav__toggle');
  var navLinks = document.querySelector('.nav__links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      navLinks.classList.toggle('is-open');
      var expanded = navLinks.classList.contains('is-open');
      navToggle.setAttribute('aria-expanded', expanded);
    });
  }

  var prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    var reveals = document.querySelectorAll('.reveal');
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // Configurar input de fecha de entrega
  var dateInput = document.getElementById('fecha');
  if (dateInput) {
    var today = new Date();
    var yyyy = today.getFullYear();
    var mm = today.getMonth() + 1;
    var dd = today.getDate();
    if (dd < 10) dd = '0' + dd;
    if (mm < 10) mm = '0' + mm;
    dateInput.min = yyyy + '-' + mm + '-' + dd;
    
    // Predeterminar para mañana
    var tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    var tyyyy = tomorrow.getFullYear();
    var tmm = tomorrow.getMonth() + 1;
    var tdd = tomorrow.getDate();
    if (tdd < 10) tdd = '0' + tdd;
    if (tmm < 10) tmm = '0' + tmm;
    dateInput.value = tyyyy + '-' + tmm + '-' + tdd;
  }

  var messages = document.querySelector('.messages');
  if (messages) {
    setTimeout(function () {
      messages.style.opacity = '0';
      messages.style.transition = 'opacity 0.5s ease';
      setTimeout(function () {
        messages.remove();
      }, 500);
    }, 4000);
  }

  // Scroll-driven video animation
  function initScrollVideo() {
    var section = document.querySelector('.scroll-video');
    var video = document.getElementById('scrollVideoSource');
    var canvas = document.getElementById('scrollVideoCanvas');
    var loader = document.getElementById('scrollVideoLoader');
    var loaderBar = document.getElementById('scrollVideoLoaderBar');
    var features = document.querySelectorAll('.scroll-feature');

    if (!section || !video || !canvas) return;

    var candidatePaths = [
      '/static/shop/videos/video.mp4',
      './static/shop/videos/video.mp4',
      '../static/shop/videos/video.mp4',
      '/Video 1 (1).mp4',
      './Video 1 (1).mp4'
    ];

    var ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    var frames = [];
    var frameMeta = { width: 0, height: 0 };
    var currentFrame = -1;
    var activeFeatureIndex = -1;
    var scrollReady = false;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    function updateLoader(progress) {
      if (loaderBar) loaderBar.style.width = Math.round(progress * 100) + '%';
    }

    function hideLoader() {
      if (loader) loader.classList.add('is-hidden');
      canvas.classList.add('is-ready');
    }

    function getDisplaySize() {
      var media = section.querySelector('.scroll-video__media');
      var ratio = frameMeta.width / frameMeta.height || 16 / 9;
      var maxWidth = Math.min(media.clientWidth, 560);
      var maxHeight = Math.min(window.innerHeight * 0.72, 560);
      var width = maxWidth;
      var height = width / ratio;

      if (height > maxHeight) {
        height = maxHeight;
        width = height * ratio;
      }

      return { width: width, height: height };
    }

    function resizeCanvas() {
      if (!frameMeta.width && video.videoWidth) {
        frameMeta = { width: video.videoWidth, height: video.videoHeight };
      }
      if (!frameMeta.width) return;
      var size = getDisplaySize();
      canvas.width = frameMeta.width;
      canvas.height = frameMeta.height;
      canvas.style.width = size.width + 'px';
      canvas.style.height = size.height + 'px';
      if (currentFrame >= 0 && frames[currentFrame]) {
        ctx.drawImage(frames[currentFrame], 0, 0, canvas.width, canvas.height);
      }
    }

    function renderFrame(progress) {
      if (!frames.length) return;

      var index = Math.min(
        frames.length - 1,
        Math.max(0, Math.round(progress * (frames.length - 1)))
      );

      if (index === currentFrame) return;
      currentFrame = index;
      ctx.drawImage(frames[index], 0, 0, canvas.width, canvas.height);
    }

    function getFeatureIndex(progress) {
      var index = 0;
      features.forEach(function (feature, i) {
        var start = parseFloat(feature.dataset.start);
        var end = parseFloat(feature.dataset.end);
        if (progress >= start && progress < end) index = i;
      });
      return index;
    }

    function showFeature(index) {
      if (index === activeFeatureIndex) return;

      features.forEach(function (feature, i) {
        var isActive = i === index;
        feature.classList.toggle('is-active', isActive);
        
        if (isActive) {
          feature.style.opacity = '1';
          feature.style.transform = 'translateX(0) translateY(-50%)';
        } else {
          feature.style.opacity = '0';
          feature.style.transform = 'translateX(-20px) translateY(-50%)';
        }
      });

      activeFeatureIndex = index;
    }

    function seekVideo(time) {
      return new Promise(function (resolve) {
        var onSeeked = function () {
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked);
        if (Math.abs(video.currentTime - time) < 0.001) {
          video.removeEventListener('seeked', onSeeked);
          resolve();
        } else {
          video.currentTime = time;
        }
      });
    }

    function extractFrames() {
      if (!video.duration || isNaN(video.duration)) {
        console.warn('Video duration not available');
        return;
      }

      var duration = video.duration;
      var frameCount = Math.max(24, Math.round(duration * 12));
      var scale = 1;
      var width = Math.round(video.videoWidth * scale);
      var height = Math.round(video.videoHeight * scale);

      var offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;
      var offCtx = offscreen.getContext('2d', { alpha: false });

      frames = [];
      frameMeta = { width: width, height: height };

      var frameIndex = 0;

      function processFrame() {
        if (frameIndex >= frameCount) {
          resizeCanvas();
          renderFrame(0);
          hideLoader();
          setupScroll();
          return;
        }

        var time = frameCount === 1 ? 0 : (frameIndex / (frameCount - 1)) * duration;
        seekVideo(time).then(function () {
          offCtx.drawImage(video, 0, 0, width, height);
          
          if (typeof createImageBitmap !== 'undefined') {
            createImageBitmap(offscreen).then(function (bitmap) {
              frames.push(bitmap);
              updateLoader((frameIndex + 1) / frameCount);
              frameIndex++;
              processFrame();
            });
          } else {
            var canvas2 = document.createElement('canvas');
            canvas2.width = width;
            canvas2.height = height;
            var ctx2 = canvas2.getContext('2d');
            ctx2.drawImage(offscreen, 0, 0);
            
            var img = new Image();
            img.onload = function () {
              frames.push(img);
              updateLoader((frameIndex + 1) / frameCount);
              frameIndex++;
              processFrame();
            };
            img.src = canvas2.toDataURL('image/jpeg', 0.85);
          }
        });
      }

      processFrame();
    }

    function setupScroll() {
      if (scrollReady) return;
      scrollReady = true;

      features.forEach(function (feature, i) {
        feature.style.opacity = i === 0 ? '1' : '0';
        feature.style.transform = i === 0 ? 'translateX(0) translateY(-50%)' : 'translateX(-20px) translateY(-50%)';
      });
      activeFeatureIndex = 0;

      function handleScroll() {
        var rect = section.getBoundingClientRect();
        var sectionHeight = section.offsetHeight;
        var windowHeight = window.innerHeight;
        
        var scrollDistance = sectionHeight - windowHeight;
        var scrollProgress = Math.max(0, Math.min(1, (windowHeight - rect.top) / (windowHeight + sectionHeight)));

        renderFrame(scrollProgress);
        showFeature(getFeatureIndex(scrollProgress));
      }

      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();
    }

    // Try to load video
    function tryLoadVideo(path) {
      return new Promise(function (resolve, reject) {
        var settled = false;
        var onMeta = function () {
          if (settled) return;
          settled = true;
          video.removeEventListener('loadedmetadata', onMeta);
          video.removeEventListener('error', onError);
          console.log('Video loaded from:', path);
          resolve();
        };
        var onError = function () {
          if (settled) return;
          settled = true;
          video.removeEventListener('loadedmetadata', onMeta);
          video.removeEventListener('error', onError);
          console.warn('Failed to load video from:', path);
          reject();
        };
        
        // Set a timeout in case the video hangs
        var timeout = setTimeout(function () {
          if (!settled) {
            settled = true;
            video.removeEventListener('loadedmetadata', onMeta);
            video.removeEventListener('error', onError);
            console.warn('Video load timeout:', path);
            reject();
          }
        }, 5000);
        
        video.addEventListener('loadedmetadata', onMeta);
        video.addEventListener('error', onError);
        video.src = path;
        video.load();
      });
    }

    // Load first available video
    function loadVideo(index) {
      if (index >= candidatePaths.length) {
        console.error('No video found at any path');
        if (loader) {
          loader.innerHTML = '<p class="scroll-video__loader-text">Error: No se pudo cargar el video</p>';
        }
        return;
      }

      console.log('Trying to load video from:', candidatePaths[index]);
      tryLoadVideo(candidatePaths[index]).then(function () {
        console.log('Successfully loaded video');
        extractFrames();
      }).catch(function () {
        console.log('Trying next path...');
        loadVideo(index + 1);
      });
    }

    loadVideo(0);
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollVideo);
  } else {
    initScrollVideo();
  }
})();
