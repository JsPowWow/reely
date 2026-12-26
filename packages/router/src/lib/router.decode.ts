// a part of a URL decoded; one that is not valid percent-encoding stays as it came
export const decode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

// one segment decoded; one that would decode into a slash stays as it came, so decoding adds no path separator
export const decodeSegment = (segment: string): string => {
  const value = decode(segment);
  return value.includes('/') ? segment : value;
};
