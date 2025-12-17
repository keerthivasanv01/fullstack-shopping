import Image from 'react-bootstrap/Image';

function HerosessionCarouselImage({ image }) {
  return (
    <Image
      src={image}
      alt="carousel slide"
      style={{
        width: "100%",
        height: "400px",
        objectFit: "cover"
      }}
    />
  );
}

export default HerosessionCarouselImage;
