import { useContext } from "react";
import { Col, Container, Row } from "react-bootstrap";
import BadgerBudsDataContext from "../../../contexts/BadgerBudsDataContext";
import BadgerBudSummary from "../../BadgerBudSummary";
import useSessionCats from "../../useSessionCats";

export default function BadgerBudsAdoptable() {
    const buds = useContext(BadgerBudsDataContext);
    const {saved, adopted, save} = useSessionCats();
    const visible = buds.filter(cat => !saved.includes(cat.id) && !adopted.includes(cat.id));
    return <div>
        <h1>Available Badger Buds</h1><p>The following cats are looking for a loving home! Could you help?</p>
        {visible.length === 0 ? <p>No buds are available for adoption!</p> : <Container fluid><Row>
            {visible.map(cat => <Col key={cat.id} xs={12} md={6} lg={4} xl={3} className="mb-3">
                <BadgerBudSummary cat={cat} onSave={save}/>
            </Col>)}
        </Row></Container>}
    </div>;
}
