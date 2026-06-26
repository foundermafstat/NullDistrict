import { Container } from "pixi.js";

export type LayerGroup = {
  root: Container;
  staticLayer: Container;
  pathLayer: Container;
  stackLayer: Container;
  effectLayer: Container;
};

export const createLayerGroup = () => {
  const root = new Container();
  const staticLayer = new Container();
  const pathLayer = new Container();
  const stackLayer = new Container();
  const effectLayer = new Container();

  stackLayer.sortableChildren = true;
  root.addChild(staticLayer, pathLayer, stackLayer, effectLayer);

  return { root, staticLayer, pathLayer, stackLayer, effectLayer };
};
