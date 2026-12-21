namespace $ {

	export function $bog_filword_words_mock( $: $, answers: Record< string, unknown > ) {

		$.$mol_fetch = class extends $.$mol_fetch {
			static override json( input: RequestInfo ) {
				const uri = new URL( String( input ) )
				const key = uri.hostname.endsWith( 'fandom.com' )
					? uri.hostname.split( '.' )[0] + ':' + uri.searchParams.get( 'cmtitle' )
					: uri.pathname + uri.search
				const answer = answers[ key ]
				if( answer === undefined ) return $mol_fail( new Error( 'offline: ' + key ) )
				return answer
			}
		}

		$.$bog_filword_words = class extends $bog_filword_words {
			static override $ = $
		}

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

	})

}
