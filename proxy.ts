
import { createClient } from "@/shared/api/supabase/supabaseMiddleware";
import { NextRequest, NextResponse } from "next/server";

// * 지금은 차단하지 않고 위반만 브라우저 콘솔에 표시함. 실제로 차단하려면 '-Report-Only'를 빼면 됨
const CSP_HEADER = 'Content-Security-Policy-Report-Only'

function buildCsp(nonce: string) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    // * 개발 모드의 React 디버깅에만 eval이 필요함
    const devEval = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''

    return [
        "default-src 'self'",
        `script-src 'self' 'nonce-${nonce}' dapi.kakao.com t1.kakaocdn.net${devEval}`,
        "style-src 'self' 'unsafe-inline'",
        `img-src 'self' data: blob: ${supabaseUrl} *.kakaocdn.net`,
        `connect-src 'self' ${supabaseUrl} ${supabaseUrl.replace(/^http/, 'ws')} dapi.kakao.com`,
        `frame-src ${supabaseUrl} place.map.kakao.com`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
    ].join('; ')
}

export default async function proxy(req: NextRequest) {
    const csp = buildCsp(btoa(crypto.randomUUID()))
    // * 요청 헤더에도 넣어야 Next가 자기 스크립트에 nonce를 붙여줌
    req.headers.set(CSP_HEADER, csp)

    const { supabase, res } = createClient(req)
    const {data: {user}} = await supabase.auth.getUser()

    const url = req.nextUrl
    // * 서비스워커(sw.js)에 붙으면 이미지 캐싱까지 제한되므로 페이지에만 적용
    if(!url.pathname.endsWith('.js')){
        res.headers.set(CSP_HEADER, csp)
    }

    const shopId = url.searchParams.get('shopId')
    const productId = url.searchParams.get('productId')
    
    const isCheckInEntry = url.pathname === '/home'  && url.searchParams.get('modal') === 'checkin' && Boolean(shopId && productId)


    if(!user && isCheckInEntry){
        const loginUrl = new URL('/', req.url)
        loginUrl.searchParams.set('next', `${url.pathname}${url.search}`)
        const redirectRes = NextResponse.redirect(loginUrl)
        res.cookies.getAll().forEach(cookie => {
            redirectRes.cookies.set(cookie)
        })
        return redirectRes
    }

    return res
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ]
}
