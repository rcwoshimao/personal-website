import PrintLines from '../PrintLines/PrintLines';

// What to show for something fetched (see useFetch): `children(data)` once it arrives, the `error`
// line if it failed, or a "[..] fetching <what>" line while waiting.
// The error prints like any other output, so `animate` and `onProgress` let a page move on after it.
const FetchState = ({ data, failed, what, error, animate, onProgress, children }) => {
  if (data) return children(data);
  if (failed) {
    return <PrintLines lines={[error]} animate={animate} onProgress={onProgress} lineClassName="ide-line is-error" />;
  }
  return <div className="ide-line"><span className="boot-status">[..]</span> fetching {what}</div>;
};

export default FetchState;
