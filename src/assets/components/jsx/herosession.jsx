import Carousel from "react-bootstrap/Carousel";
import ExampleCarouselImage from "./herosessionCarousel.jsx";
import { motion } from "framer-motion";

import img1 from "../../images/img1.jpg";
import img2 from "../../images/img2.jpg";
import img3 from "../../images/img3.jpg";

function HeroSession() {
  const captionAnimation = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  return (
    <Carousel fade interval={2000} pause={true}>
      <Carousel.Item>
        <ExampleCarouselImage image={img1} />
        <Carousel.Caption as={motion.div} initial="hidden" whileInView="visible" viewport={{ once: false }} variants={captionAnimation}>
          <motion.h3 variants={captionAnimation}>THIS IS WEDDING SEASONS</motion.h3>
          <motion.p variants={captionAnimation}>New wedding collection avalible now.</motion.p>
        </Carousel.Caption>
      </Carousel.Item>

      <Carousel.Item>
        <ExampleCarouselImage image={img2} />
        <Carousel.Caption as={motion.div} initial="hidden" whileInView="visible" viewport={{ once: false }} variants={captionAnimation}>
          <motion.h3 variants={captionAnimation}>60% offer </motion.h3>
          <motion.p variants={captionAnimation}>Don't miss out on our limited-time discount.</motion.p>
        </Carousel.Caption>
      </Carousel.Item>

      <Carousel.Item>
        <ExampleCarouselImage image={img3} />
        <Carousel.Caption as={motion.div} initial="hidden" whileInView="visible" viewport={{ once: false }} variants={captionAnimation}>
          <motion.h3 variants={captionAnimation}>International Men's week</motion.h3>
          <motion.p variants={captionAnimation}>Celebrate with exclusive offers on men's fashion.</motion.p>
        </Carousel.Caption>
      </Carousel.Item>
    </Carousel>
  );
}

export default HeroSession;
