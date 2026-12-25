import { isArray } from './is_array';
import { isFunction } from './is_function';
import { isNumber } from './is_number';
import { isObject } from './is_object';
import { isString } from './is_string';
import { isValid } from './is_valid';
import { a_or_an } from './a_or_an';
import { calculateClockDrift } from './calculate_clock_drift';
import { camelToSnake } from './camel_to_snake';
import { chunk } from './chunk';
import { cleanResponse } from './clean_response';
import { decrypt } from './decrypt';
import { deepClone } from './deep_clone';
import { encrypt } from './encrypt';
import { equals } from './equals';
import { factorial } from './factorial';
import { fibonacci } from './fibonacci';
import { fibonacciSequence } from './fibonacci_sequence';
import { generateId } from './generate_id';
import { get } from './get';
import { hideRandom } from './hide_random';
import { isPrime } from './is_prime';
import { jsonToQueryString } from './json_to_query_string';
import { notifyMe } from './notify_me';
import { omit } from './omit';
import { pick } from './pick';
import { queryStringToJson } from './query_string_to_json';
import { reParseString } from './re_parse_string';
import { Dep, reactive, watcher } from './reactive';
import { repeat } from './repeat';
import { resetString } from './reset_string';
import { rotate } from './rotate';
import { rotateArray } from './rotate_array';
import { rotateCounterClockwise } from './rotate_counter_clockwise';
import { sieveOfEratosthenes } from './sieve_of_eratosthenes';
import { snakeToCamel } from './snake_to_camel';
import { sniffId } from './sniff_id';
import { sumOf } from './sum_of';
import { to } from './to';
import { toBase64 } from './to_base_64';
import { transpose } from './transpose';
import { trickle_first_stage, trickle_second_stage } from './trickle';

export {
  isArray,
  isFunction,
  isNumber,
  isObject,
  isString,
  isValid,
  a_or_an,
  calculateClockDrift,
  camelToSnake,
  chunk,
  cleanResponse,
  decrypt,
  deepClone,
  encrypt,
  equals,
  factorial,
  fibonacci,
  fibonacciSequence,
  generateId,
  get,
  hideRandom,
  isPrime,
  jsonToQueryString,
  notifyMe,
  omit,
  pick,
  queryStringToJson,
  reParseString,
  Dep,
  reactive,
  watcher,
  repeat,
  resetString,
  rotate,
  rotateArray,
  rotateCounterClockwise,
  sieveOfEratosthenes,
  snakeToCamel,
  sniffId,
  sumOf,
  to,
  toBase64,
  transpose,
  trickle_first_stage,
  trickle_second_stage,
};

export type { equalsPayloadType } from './equals';
export type { NotifyPayload } from './notify_me';
export type { Digit, Row } from './trickle';

export const WaelioUtils = {
  isArray,
  isFunction,
  isNumber,
  isObject,
  isString,
  isValid,
  a_or_an,
  calculateClockDrift,
  camelToSnake,
  chunk,
  cleanResponse,
  decrypt,
  deepClone,
  encrypt,
  equals,
  factorial,
  fibonacci,
  fibonacciSequence,
  generateId,
  get,
  hideRandom,
  isPrime,
  jsonToQueryString,
  notifyMe,
  omit,
  pick,
  queryStringToJson,
  reParseString,
  Dep,
  reactive,
  watcher,
  repeat,
  resetString,
  rotate,
  rotateArray,
  rotateCounterClockwise,
  sieveOfEratosthenes,
  snakeToCamel,
  sniffId,
  sumOf,
  to,
  toBase64,
  transpose,
  trickle_first_stage,
  trickle_second_stage,
};

export namespace WaelioTools {
  export type Utils = typeof WaelioUtils;
}

export default WaelioUtils;
