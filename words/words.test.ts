namespace $ {

	export function $bog_filword_words_mock( $: $, answers: Record< string, unknown > ) {

		const calls = {} as Record< string, number >

		$.$mol_wait_timeout = function() {}

		$.$mol_fetch = class extends $.$mol_fetch {
			static override json( input: RequestInfo ) {
				const uri = new URL( String( input ) )
				const key = uri.hostname.endsWith( 'fandom.com' )
					? uri.hostname.split( '.' )[0] + ':' + uri.searchParams.get( 'cmtitle' )
					: uri.pathname + uri.search
				calls[ key ] = ( calls[ key ] ?? 0 ) + 1
				const answer = answers[ key ]
				if( answer === undefined ) return $mol_fail( new Error( 'offline: ' + key ) )
				if( typeof answer === 'function' ) return answer( calls[ key ] )
				return answer
			}
		}

		$.$bog_filword_words = class extends $bog_filword_words {
			static override $ = $
		}

		return calls
	}

	$mol_test({

		'dictionaries are upper case single words'( $ ) {

			$bog_filword_words_mock( $, {} )

			for( const word of [ ... $.$bog_filword_words.slang(), ... $.$bog_filword_words.anime() ] ) {
				$mol_assert_ok( /^[А-ЯЁ]{3,12}$/.test( word ) )
			}

			$mol_assert_ok( $.$bog_filword_words.slang().includes( 'КРИНЖ' ) )
			$mol_assert_ok( $.$bog_filword_words.anime().includes( 'НАРУТО' ) )

		},

		'rude words never pass'( $ ) {
			$mol_assert_equal( $bog_filword_words.clean([ 'кринж', 'жопис', 'сексануть', 'а банана не хочешь?', 'ок' ]).join(), 'КРИНЖ' )
		},

		'fandom takes heroes main first and wiki terms'( $ ) {

			$bog_filword_words_mock( $, {
				'/api/animes/20': { russian: 'Наруто', name: 'Naruto', franchise: 'naruto' },
				'/api/animes/20/roles': [
					{ roles: [ 'Supporting' ], character: { russian: 'Майто Гай' } },
					{ roles: [ 'Supporting' ], character: { russian: 'Старейшина клана Хьюга' } },
					{ roles: [ 'Main' ], character: { russian: 'Наруто Узумаки' } },
					{ roles: [ 'Main' ], character: null },
				],
				'naruto:Категория:Дзюцу': { query: { categorymembers: [ { title: 'Расенган' }, { title: 'Техника Теневого Клонирования' } ] } },
			} )

			$mol_assert_equal( $.$bog_filword_words.fandom( '20' ).join(), 'НАРУТО,УЗУМАКИ,МАЙТО,ГАЙ,РАСЕНГАН' )

		},

		'fandom survives wiki outage'( $ ) {

			$bog_filword_words_mock( $, {
				'/api/animes/20': { russian: 'Наруто', name: 'Naruto', franchise: 'naruto' },
				'/api/animes/20/roles': [ { roles: [ 'Main' ], character: { russian: 'Саске Учиха' } } ],
			} )

			$mol_assert_equal( $.$bog_filword_words.fandom( '20' ).join(), 'САСКЕ,УЧИХА' )

		},

		'fandoms list maps ids to russian titles'( $ ) {

			$bog_filword_words_mock( $, {
				'/api/animes?order=popularity&limit=50': [ { id: 20, russian: 'Наруто', name: 'Naruto' }, { id: 1, russian: '', name: 'Bebop' } ],
			} )

			$mol_assert_like( $.$bog_filword_words.fandoms( '' ), { 20: 'Наруто', 1: 'Bebop' } )

		},

		'shikimori retries busy answers'( $ ) {

			const calls = $bog_filword_words_mock( $, {
				'/api/animes/20': ( call: number )=> call < 3
					? $mol_fail( new Error( 'Too Many Requests' ) )
					: { russian: 'Наруто', name: 'Naruto', franchise: null },
			} )

			$mol_assert_equal( $.$bog_filword_words.fandom_title( '20' ), 'Наруто' )
			$mol_assert_equal( calls[ '/api/animes/20' ], 3 )

		},

		'shikimori gives up after tries and fandom stays empty'( $ ) {

			const calls = $bog_filword_words_mock( $, {} )

			$mol_assert_equal( $.$bog_filword_words.fandom_safe( '20' ).length, 0 )
			$mol_assert_equal( $.$bog_filword_words.fandom_title( '20' ), '#20' )
			$mol_assert_equal( calls[ '/api/animes/20/roles' ], $bog_filword_words.shiki_tries() )

		},

		'shikimori answers are kept in local storage'( $ ) {

			$bog_filword_words_mock( $, {
				'/api/animes/20': { russian: 'Наруто', name: 'Naruto', franchise: null },
			} )

			$.$bog_filword_words.fandom_title( '20' )

			const saved = $.$mol_state_local.value( 'bog_filword_shiki:animes/20' ) as { data: { russian: string } }
			$mol_assert_equal( saved.data.russian, 'Наруто' )

		},

		'shikimori is not asked when local storage knows'( $ ) {

			const calls = $bog_filword_words_mock( $, {} )
			$.$mol_state_local.value( 'bog_filword_shiki:animes/20', { time: Date.now(), data: { russian: 'Блич' } } )

			$mol_assert_equal( $.$bog_filword_words.fandom_title( '20' ), 'Блич' )
			$mol_assert_equal( calls[ '/api/animes/20' ], undefined )

		},

		'stale local storage is asked again'( $ ) {

			$bog_filword_words_mock( $, { '/api/animes/20': { russian: 'Наруто', name: 'Naruto', franchise: null } } )
			$.$mol_state_local.value( 'bog_filword_shiki:animes/20', { time: 0, data: { russian: 'Блич' } } )

			$mol_assert_equal( $.$bog_filword_words.fandom_title( '20' ), 'Наруто' )

		},

		'shikimori calls are spaced'( $ ) {

			$bog_filword_words_mock( $, {} )

			const words = $.$bog_filword_words
			const first = words.shiki_slot([ 'a', 0 ])
			const second = words.shiki_slot([ 'b', 0 ])

			$mol_assert_ok( second - first >= words.shiki_gap() )
			$mol_assert_equal( words.shiki_slot([ 'a', 0 ]), first )

		},

	})

}
