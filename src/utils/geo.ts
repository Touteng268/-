/**
 * 经纬度转3D球面坐标
 * @param lat 纬度 (-90 ~ 90)
 * @param lon 经度 (-180 ~ 180)
 * @param radius 球体半径
 */
export function latLonToVector3(lat: number, lon: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return [x, y, z];
}

/**
 * 3D坐标转经纬度
 */
export function vector3ToLatLon(x: number, y: number, z: number): [number, number] {
  const radius = Math.sqrt(x * x + y * y + z * z);
  const lat = 90 - Math.acos(y / radius) * (180 / Math.PI);
  const lon = Math.atan2(z, -x) * (180 / Math.PI) - 180;
  return [lat, lon];
}

/**
 * 计算两点之间的弧度
 */
export function angleBetweenPoints(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return c;
}

/**
 * 计算球面距离（公里）
 */
export function sphericalDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number,
  earthRadius = 6371
): number {
  return earthRadius * angleBetweenPoints(lat1, lon1, lat2, lon2);
}

/**
 * 获取国家边界框
 */
export function getCountryBounds(
  center: [number, number],
  radiusDegrees = 10
): {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
} {
  const [lat, lon] = center;
  return {
    minLat: lat - radiusDegrees,
    maxLat: lat + radiusDegrees,
    minLon: lon - radiusDegrees,
    maxLon: lon + radiusDegrees,
  };
}

/**
 * 检查点是否在国家范围内
 */
export function isPointInCountry(
  pointLat: number,
  pointLon: number,
  countryCenter: [number, number],
  threshold = 15
): boolean {
  const [centerLat, centerLon] = countryCenter;
  const distance = sphericalDistance(pointLat, pointLon, centerLat, centerLon);
  return distance < threshold;
}
