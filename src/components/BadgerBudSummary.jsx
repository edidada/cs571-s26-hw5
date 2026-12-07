import { useState } from "react";
import { Button, Card, Carousel } from "react-bootstrap";

export default function BadgerBudSummary({cat, inBasket = false, onSave, onUnselect, onAdopt}) {
    const [expanded, setExpanded] = useState(false);
    const image = id => `https://raw.githubusercontent.com/CS571-S26/hw5-api-static-content/main/cats/${id}`;
    const imageStyle = {aspectRatio: "1/1", objectFit: "cover"};
    return <Card className="h-100">
        {expanded && !inBasket ? <Carousel interval={null}>
            {cat.imgIds.map((id, index) => <Carousel.Item key={id}>
                <img className="d-block w-100" style={imageStyle} src={image(id)} alt={`A picture of ${cat.name}, photo ${index + 1}`}/>
            </Carousel.Item>)}
        </Carousel> : <Card.Img variant="top" style={imageStyle} src={image(cat.imgIds[0])} alt={`A picture of ${cat.name}`}/>}
        <Card.Body>
            <Card.Title as="h2">{cat.name}</Card.Title>
            {expanded && !inBasket && <div>
                <p>Gender: {cat.gender}</p><p>Breed: {cat.breed}</p>
                <p>Age: {cat.age} month(s)</p>
                {cat.description && <p>{cat.description}</p>}
            </div>}
            <div className="d-flex gap-2 flex-wrap">
                {inBasket ? <>
                    <Button variant="secondary" onClick={() => onUnselect(cat)}>unselect</Button>
                    <Button variant="success" onClick={() => onAdopt(cat)}>adopt</Button>
                </> : <>
                    <Button aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? "show less" : "show more"}</Button>
                    <Button variant="secondary" onClick={() => onSave(cat)}>save</Button>
                </>}
            </div>
        </Card.Body>
    </Card>;
}
