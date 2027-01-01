import dns from 'node:dns/promises';
import ipaddr from 'ipaddr.js';

function isPublicIp(value) {
  try {
    const address = ipaddr.process(value);
    return address.range() === 'unicast';
  } catch {
    return false;
  }
}

export async function validatePublicUrl(rawValue) {
  let url;
  try {
    url = new URL(rawValue);
  } catch {
    throw new Error('Enter a valid http:// or https:// website URL.');
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only http:// and https:// websites can be scanned.');
  }
  if (url.username || url.password) {
    throw new Error('URLs containing usernames or passwords are not allowed.');
  }
  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const expectedPort = url.protocol === 'https:' ? '443' : '80';
  if (url.port && url.port !== expectedPort) {
    throw new Error('Only standard HTTP and HTTPS ports can be scanned.');
  }

  if (ipaddr.isValid(hostname)) {
    if (!isPublicIp(hostname)) {
      throw new Error('Private and reserved network addresses cannot be scanned.');
    }
    return url;
  }
  if (!hostname.includes('.') || hostname.endsWith('.')) {
    throw new Error('Only complete public domain names can be scanned.');
  }

  let addresses;
  try {
    addresses = await dns.lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new Error('The website host could not be resolved.');
  }
  if (!addresses.length || addresses.some(({ address }) => !isPublicIp(address))) {
    throw new Error('Private and reserved network addresses cannot be scanned.');
  }
  return url;
}
