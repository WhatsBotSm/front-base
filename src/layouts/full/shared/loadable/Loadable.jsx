import React, { Suspense } from "react";

const Loadable = (Component) => {
  const LoadableComponent = (props) => (
    <Suspense>
      <Component {...props} />
    </Suspense>
  );

  LoadableComponent.displayName = `Loadable(${Component.displayName || Component.name || "Component"})`;
  return LoadableComponent;
};

export default Loadable;
