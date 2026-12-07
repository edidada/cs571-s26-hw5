import { useContext } from "react";
import { Col, Container, Row } from "react-bootstrap";
import BadgerBudsDataContext from "../../../contexts/BadgerBudsDataContext";
import BadgerBudSummary from "../../BadgerBudSummary";
import useSessionCats from "../../useSessionCats";

export default function BadgerBudsBasket() {
    const buds = useContext(BadgerBudsDataContext);
    const {saved, adopted, unselect, adopt} = useSessionCats();
    const visible = buds.filter(cat => saved.includes(cat.id) && !adopted.includes(cat.id));
    return <div>
        <h1>Badger Buds Basket</h1><p>These cute cats could be all yours!</p>
        {visible.length === 0 ? <p>You have no buds in your basket!</p> : <Container fluid><Row>
            {visible.map(cat => <Col key={cat.id} xs={12} md={6} lg={4} xl={3} className="mb-3">
                <BadgerBudSummary cat={cat} inBasket onUnselect={unselect} onAdopt={adopt}/>
            </Col>)}
        </Row></Container>}
    </div>;
}
