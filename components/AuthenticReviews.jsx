"use client";

import { useEffect, useRef, useState } from "react";

const videos = [
  "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/testimonialvideo/20261218-143142.mp4",
  "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/testimonialvideo/20261218-143203.mp4",
  "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/testimonialvideo/20261218-143213.mp4",
  "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/testimonialvideo/20261218-143236.mp4",
  "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/testimonialvideo/20261218-143247.mp4",
  "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/testimonialvideo/20261218-143255.mp4",
  "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/testimonialvideo/20261218-143306.mp4",
  "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/testimonialvideo/20261218-143323.mp4",
  "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/testimonialvideo/20261218-143334.mp4",
];

export default function AuthenticReviews() {
  const [activeIndex, setActiveIndex] = useState(2);
  const [playingIndex, setPlayingIndex] = useState(null);
  const [muted, setMuted] = useState(videos.map(() => true));

  const videoRefs = useRef([]);

  /*
   * Auto slider
   * Slider only moves when no video is playing.
   */
  useEffect(() => {
    if (playingIndex !== null) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % videos.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [playingIndex]);

  /*
   * Pause videos when 
   active slide changes.
   */

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;

      if (index !== activeIndex) {
        video.pause();
        video.currentTime = 0;
      }
    });

    setPlayingIndex(null);
  }, [activeIndex]);

  const getPosition = (index) => {
    let position = index - activeIndex;

    if (position > videos.length / 2) {
      position -= videos.length;
    }

    if (position < -videos.length / 2) {
      position += videos.length;
    }

    return position;
  };

  const togglePlay = (index) => {
    const video = videoRefs.current[index];

    if (!video) return;

    if (video.paused) {
      // Pause all other videos
      videoRefs.current.forEach((otherVideo, otherIndex) => {
        if (otherVideo && otherIndex !== index) {
          otherVideo.pause();
        }
      });

      // Apply this video's own mute state
      video.muted = muted[index];

      video
        .play()
        .then(() => {
          setPlayingIndex(index);
        })
        .catch(() => {});
    } else {
      video.pause();
      setPlayingIndex(null);
    }
  };

  // function for the sound control

  const toggleMute = (e, index) => {
    e.stopPropagation();

    const video = videoRefs.current[index];

    if (!video) return;

    const newMuted = !video.muted;

    video.muted = newMuted;

    setMuted((prev) => {
      const updated = [...prev];
      updated[index] = newMuted;
      return updated;
    });
  };

  return (
    <section className="w-full overflow-hidden bg-white py-7 md:py-19">
      <div className="mx-auto w-full">
     
        <h2 className="md:mb-16 text-center text-[42px]  text-[#000] font-[var(--font-roboto)] md:text-[58px]  md:font-medium md:leading-normal">
          Authentic Reviews
        </h2>

       
        <div className="relative mx-auto flex  h-[400px] md:h-[536px] w-full max-w-[1600px] items-center justify-center">
          {videos.map((video, index) => {
            const position = getPosition(index);

            if (Math.abs(position) > 2) return null;

            const isActive = position === 0;
            const isPlaying = playingIndex === index;

            return (
              <div
                key={video}
                onClick={() => setActiveIndex(index)}
                className={`
                  absolute left-1/2 top-1/2
                  w-[180px]
                  md:w-[220px]
                  lg:w-[260px]
                  xl:w-[302px]0
                  overflow-hidden
                  cursor-pointer
                  transition-all
                  duration-700
                  ease-[cubic-bezier(0.22,1,0.36,1)]
                  ${isActive ? "z-30" : "z-10"}
                `}
                style={{
                  aspectRatio: "40 / 71",
                  transform: `
                    translate(-50%, -50%)
                    translateX(calc(${position} * clamp(190px, 19vw, 310px)))
                    scale(${isActive ? 1 : 0.82})
                  `,
                }}
              >
                <div className="relative h-full w-full bg-black">
                  {/* Video */}
                  <video
                    ref={(el) => {
                      videoRefs.current[index] = el;
                    }}
                    src={video}
                    muted={muted[index]}
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                    onPlay={() => {
                      setPlayingIndex(index);
                    }}
                    onPause={() => {
                      if (playingIndex === index) {
                        setPlayingIndex(null);
                      }
                    }}
                  />

                  {/* Overlay for side videos */}
                  {!isActive && (
                    <div className="absolute inset-0 bg-black/10" />
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlay(index);
                    }}
                    className="
    absolute
    bottom-4
    left-4
    z-40
    flex
    h-9
    w-9
    items-center
    justify-center
    rounded-full
    border
    border-white/80
    bg-black/50
    text-white
    backdrop-blur-sm
    transition
    hover:scale-110
  "
                    aria-label={isPlaying ? "Pause video" : "Play video"}
                  >
                    {isPlaying ? (
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                      </svg>
                    ) : (
                      <svg
                        className="ml-0.5 h-4 w-4 fill-current"
                        viewBox="0 0 24 24"
                      >
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    )}
                  </button>

                  {/* Volume button remains in bottom-right corner */}

                  {/* Volume / Music Control */}
                  <button
                    onClick={(e) => toggleMute(e, index)}
                    className="
    absolute
    bottom-4
    right-4
    z-40
    flex
    h-9
    w-9
    items-center
    justify-center
    rounded-full
    bg-black/50
    text-white
    backdrop-blur-sm
    transition-all
    duration-200
    hover:scale-110
    active:scale-95
  "
                    aria-label={muted[index] ? "Unmute video" : "Mute video"}
                  >
                    {muted[index] ? (
                      /* Muted */
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        className="h-5 w-5 fill-none stroke-current"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M11 5 6 9H2v6h4l5 4V5z" />
                        <line x1="23" y1="9" x2="17" y2="15" />
                        <line x1="17" y1="9" x2="23" y2="15" />
                      </svg>
                    ) : (
                      /* Unmuted */
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        className="h-5 w-5 fill-none stroke-current"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M11 5 6 9H2v6h4l5 4V5z" />
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>


      </div>
    </section>
  );
}
