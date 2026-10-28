#!/usr/bin/env python3
"""Real local HTTP checks; never prints session cookies or provider keys."""
import argparse
import copy
import datetime as dt
import http.cookiejar
import json
import os
import urllib.error
import urllib.request


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base-url', default=os.environ.get('BASE_URL', 'http://localhost:3001'))
    args = parser.parse_args()
    base = args.base_url.rstrip('/')

    class Client:
        def __init__(self):
            self.jar = http.cookiejar.CookieJar()
            self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.jar))

        def request(self, method, path, data=None, origin=None, headers=None):
            values = {'Origin': origin or base, 'Content-Type': 'application/json', **(headers or {})}
            request = urllib.request.Request(base + path, data=None if data is None else json.dumps(data).encode(), headers=values, method=method)
            try:
                response = self.opener.open(request, timeout=10)
            except urllib.error.HTTPError as error:
                response = error
            with response:
                raw = response.read().decode()
                return response.status, json.loads(raw) if 'json' in response.headers.get('Content-Type', '') else raw

        def login(self, email):
            status, body = self.request('POST', '/api/login', {'email': email, 'password': os.environ.get('DEMO_PASSWORD', 'DemoFunnel2026!')})
            assert status == 200, ('login', status)
            return body

    owner, harbor = Client(), Client()
    assert owner.request('GET', '/api/health')[0] == 200
    assert owner.request('GET', '/api/canvas')[0] == 401
    assert owner.request('POST', '/api/login', {'email': 'owner@example.com', 'password': 'incorrect'}, origin='https://untrusted.example.org')[0] == 403
    owner.login('owner@example.com')
    harbor.login('harbor@example.com')
    status, sources_a = owner.request('GET', '/api/sources')
    assert status == 200 and len(sources_a) == 2 and all('Harbor' not in row['name'] for row in sources_a)
    status, sources_b = harbor.request('GET', '/api/sources')
    assert status == 200 and len(sources_b) == 2 and all('Harbor' in row['name'] for row in sources_b)
    assert not set(row['id'] for row in sources_a) & set(row['id'] for row in sources_b)
    status, canvas = owner.request('GET', '/api/canvas')
    assert status == 200
    status, other = harbor.request('GET', '/api/canvas')
    assert status == 200 and canvas['id'] != other['id']
    original = copy.deepcopy(canvas['canvas'])
    forged = copy.deepcopy(original)
    forged['nodes'][0]['sourceId'] = sources_b[0]['id']
    assert owner.request('PUT', '/api/canvas', {'expectedRevision': canvas['revision'], 'canvas': forged})[0] == 400
    assert owner.request('PUT', '/api/canvas', {'expectedRevision': canvas['revision'] + 999, 'canvas': original})[0] == 409
    moved = copy.deepcopy(original)
    moved['nodes'][0]['position']['x'] += 55
    status, saved = owner.request('PUT', '/api/canvas', {'expectedRevision': canvas['revision'], 'canvas': moved})
    assert status == 200 and saved['revision'] == canvas['revision'] + 1
    assert owner.request('GET', '/api/canvas')[1]['canvas']['nodes'][0]['position']['x'] == moved['nodes'][0]['position']['x']
    assert owner.request('PUT', '/api/canvas', {'expectedRevision': saved['revision'], 'canvas': original})[0] == 200
    today = dt.datetime.now(dt.timezone.utc).date()
    start, end = today - dt.timedelta(days=6), today + dt.timedelta(days=1)
    prefix = f'/api/report?from={start}&to={end}'
    expected = {'live': 'has-data', 'zero': 'has-data', 'empty': 'no-source-for-period', 'degraded': 'source-degraded', 'offline': 'upstream-unreachable'}
    for scenario, state in expected.items():
        status, report = owner.request('GET', prefix + '&scenario=' + scenario)
        assert status == 200, ('report', scenario, status)
        assert all(node['current']['state'] == state for node in report['nodes']), (scenario, state)
        assert len(report['current']['sourceIds']) == 1
        if scenario == 'live':
            assert report['current']['raw'] == report['nodes'][0]['current']['raw']
            assert report['comparison'] is not None
        if scenario == 'zero':
            assert report['current']['raw']['clicks'] == 0
            assert report['current']['rates']['ctr'] is None
        if scenario in ('empty', 'offline'):
            assert report['current']['raw'] is None and report['comparison'] is None
        if scenario == 'degraded':
            assert report['current']['partial'] and report['comparison'] is None
        assert 'local-demo-private-metrics-key' not in json.dumps(report)
    status, latest = owner.request('GET', '/api/canvas')
    unbound = copy.deepcopy(latest['canvas'])
    unbound['nodes'][0]['sourceId'] = None
    status, saved = owner.request('PUT', '/api/canvas', {'expectedRevision': latest['revision'], 'canvas': unbound})
    assert status == 200
    assert owner.request('GET', prefix)[1]['nodes'][0]['current']['state'] == 'no-source-bound'
    assert owner.request('PUT', '/api/canvas', {'expectedRevision': saved['revision'], 'canvas': original})[0] == 200
    assert owner.request('GET', '/api/report?from=2026-02-30&to=2026-03-02')[0] == 400
    assert owner.request('GET', prefix + '&tenantId=' + other['id'])[0] == 400
    assert 'local-demo-private-metrics-key' not in owner.request('GET', '/')[1]
    assert owner.request('POST', '/api/logout', {})[0] == 200
    assert owner.request('GET', '/api/canvas')[0] == 401
    print(json.dumps({'event': 'http_acceptance_passed', 'tenant_isolation': True, 'five_data_states': True, 'zero_is_valid': True, 'canvas_revision_and_position': True, 'origin_guard': True, 'private_provider_key': True}, indent=2))


if __name__ == '__main__':
    main()
