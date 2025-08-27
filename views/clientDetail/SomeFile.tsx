import { generateContractContentRemote } from "../services/geminiService"; // ruta relativa o "@/services/geminiService" según tu alias
import { useClient } from "@/context/clientContext";
import { useState } from "react";
import dynamic from "next/dynamic";
import { Button, Col, Row } from "antd";
import { LoadingOutlined } from "@ant-design/icons";

const DynamicReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const ContractGenerator = () => {
  const { client } = useClient();
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  const onClickGenerate = async () => {
    setLoading(true);
    const text = await generateContractContentRemote(client, "Aliant Go", 1200);
    setValue(text);
    setLoading(false);
  };

  return (
    <Row gutter={16}>
      <Col span={24}>
        <Button
          type="primary"
          onClick={onClickGenerate}
          loading={loading}
          icon={loading ? <LoadingOutlined /> : null}
        >
          Generar contrato
        </Button>
      </Col>
      <Col span={24}>
        <DynamicReactQuill value={value} onChange={setValue} />
      </Col>
    </Row>
  );
};

export default ContractGenerator;
