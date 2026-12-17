import { analyze } from "./workflow";
import type { Data, Inputs } from "./model";
self.onmessage = ({
  data,
}: {
  data: { ledger: Data; params: Inputs; jobId: string };
}) => {
  const { ledger, params, jobId } = data;
  try {
    self.postMessage({ jobId, result: analyze(ledger, params) });
  } catch (error) {
    self.postMessage({ jobId, error: String(error) });
  }
};
