import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SOURCE_URL = 'https://live.ecomm-data.com/assignment'
const OUTPUT_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../src/data/broadcasts.json',
)
const MAX_BROADCASTS = 10

const platformNames = {
  naver: '네이버쇼핑LIVE',
  cjonstyle: 'CJ온스타일',
  gsshop: 'GS SHOP 라이브',
  gongyoung: '공영라방',
  hmall: '현대Hmall 쇼라',
}

const liveCategoryNames = {
  50000090: '디지털/가전',
  50000096: '디지털/가전',
  50000105: '가구/인테리어',
  50000109: '가구/인테리어',
  50000116: '출산/육아',
  50000149: '식품',
  50000151: '디지털/가전',
  50000160: '식품',
  50000167: '패션의류',
  50000173: '패션잡화',
  50000205: '디지털/가전',
  50000208: '디지털/가전',
  50000210: '디지털/가전',
  50000212: '디지털/가전',
  50000213: '디지털/가전',
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

async function fetchPageProps(type) {
  const url = type === 'hs' ? `${SOURCE_URL}?type=hs` : SOURCE_URL
  const response = await fetch(url, {
    headers: { 'user-agent': 'cv3-broadcast-ranking-data-collector/1.0' },
  })

  assert(response.ok, `${url} 요청 실패: HTTP ${response.status}`)

  const html = await response.text()
  const match = html.match(
    /<script id="__NEXT_DATA__" type="application\/json">(?<json>.*?)<\/script>/s,
  )

  assert(match?.groups?.json, `${url}에서 __NEXT_DATA__를 찾지 못했습니다.`)

  const pageProps = JSON.parse(match.groups.json).props?.pageProps
  assert(pageProps?.type === type, `${url}의 방송 유형이 예상과 다릅니다.`)
  assert(Array.isArray(pageProps.list), `${url}의 방송 목록 형식이 올바르지 않습니다.`)
  assert(
    pageProps.list.length >= MAX_BROADCASTS,
    `${url}의 방송이 ${MAX_BROADCASTS}개보다 적습니다.`,
  )

  return pageProps
}

function normalizeLive(item, index) {
  const channel = platformNames[item.platform_id]
  const category = liveCategoryNames[item.cid]

  assert(item.objectID && item.title, `라방 ${index + 1}위의 필수 정보가 없습니다.`)
  assert(channel, `알 수 없는 라방 플랫폼입니다: ${item.platform_id}`)
  assert(category, `알 수 없는 라방 분류입니다: ${item.cid} (${item.title})`)

  return {
    id: item.objectID,
    rank: index + 1,
    title: item.title.trim(),
    channel,
    category,
    broadcastAt: item.datetime_start,
    audienceMetric: item.visit_cnt,
    salesCount: item.sales_cnt,
    revenue: item.sales_amt,
    productCount: item.product_cnt,
  }
}

function normalizeHomeShopping(item, index) {
  assert(item.hsshow_id && item.hsshow_title, `홈쇼핑 ${index + 1}위의 필수 정보가 없습니다.`)
  assert(item.platform_name, `홈쇼핑 ${index + 1}위의 채널 정보가 없습니다.`)
  assert(item.cat?.cat_name, `홈쇼핑 ${index + 1}위의 분류 정보가 없습니다.`)

  return {
    id: item.hsshow_id,
    rank: index + 1,
    title: item.hsshow_title.trim(),
    channel: item.platform_name,
    category: item.cat.cat_name,
    broadcastAt: item.hsshow_datetime_start,
    audienceMetric: item.visit_cnt,
    salesCount: item.sales_cnt,
    revenue: item.sales_amt,
    productCount: item.item_cnt,
  }
}

function validateUniqueIds(broadcasts) {
  const ids = broadcasts.map(({ id }) => id)
  assert(new Set(ids).size === ids.length, '방송 ID가 중복되었습니다.')
}

async function main() {
  const [livePage, homeShoppingPage] = await Promise.all([
    fetchPageProps('lb'),
    fetchPageProps('hs'),
  ])

  const live = livePage.list.slice(0, MAX_BROADCASTS).map(normalizeLive)
  const homeShopping = homeShoppingPage.list
    .slice(0, MAX_BROADCASTS)
    .map(normalizeHomeShopping)

  validateUniqueIds([...live, ...homeShopping])

  const output = {
    metadata: {
      source: SOURCE_URL,
      collectedAt: new Date().toISOString(),
    },
    live,
    homeShopping,
  }

  await mkdir(dirname(OUTPUT_PATH), { recursive: true })
  await writeFile(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8')

  console.log(`라방 ${live.length}개와 홈쇼핑 ${homeShopping.length}개를 저장했습니다.`)
  console.log(`출력: ${OUTPUT_PATH}`)
}

main().catch((error) => {
  console.error(`데이터 수집 실패: ${error.message}`)
  process.exitCode = 1
})
