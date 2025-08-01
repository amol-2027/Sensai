"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useRef, useEffect } from "react";

const Herosection = () => {
  const imageRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const imageElement = imageRef.current;
      const scrollPosition = window.scrollY;
      const scrollThreshold = 100;

      if (scrollPosition > scrollThreshold) {
        imageElement.classList.add("scrolled");
      } else {
        imageElement.classList.remove("scrolled");
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="w-full pt-36 md:pt-48 pb-10">
      <div className="space-y-6 text-center">
        <div className="space-y-6 mx-auto">
          <h1
            style={{
              background:
                "linear-gradient(90deg, #e0e0e0 0%, #b0b0b0 40%, #f5f5f5 60%, #b0b0b0 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              color: "transparent",
            }}
            className="text-7xl font-extrabold tracking-tight"
          >
            Your AI Career Coach for
            <br />
            Professional Success
          </h1>

          <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl">
            Advance your career with personalized guidance , interview prep and
            AI-powered tools for landing your dream job.
          </p>
        </div>
        <br />
      </div>

      <div className="flex items-center justify-center space-x-4">
        <Link href="/dashboard">
          <Button size="lg" className="px-8">
            Get Started
          </Button>
        </Link>
        <Link href="https://www.linkedin.com/in/amol-rathod-8ab31926b/">
          <Button size="lg" className="px-8" variant="outline">
            Connect with me
          </Button>
        </Link>
      </div>
      <br />
      <div className="hero-image-wrapper mt-5 md:mt-0">
        <div ref={imageRef} className="hero-image">
          <Image
            src={"/banner.jpeg"}
            width={1280}
            height={720}
            alt="Hero Section"
            className="rounded-lg shadow-2x1 border mx-auto"
            priority
          />
        </div>
      </div>
    </section>
  );
};

export default Herosection;
