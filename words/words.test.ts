namespace $ {

	export function $bog_filword_words_mock( $: $, pages: Record< string, string[] >, shiki: Record< string, unknown > = {} ) {

		$.$mol_fetch = class extends $.$mol_fetch {
			static override json( input: RequestInfo ) {

				const uri = new URL( String( input ) )
				if( uri.hostname === 'shikimori.io' ) {
					const answer = shiki[ uri.pathname + uri.search ]
					if( answer === undefined ) return $mol_fail( new Error( 'Shikimori is down' ) )
					return answer
				}

				const category = uri.searchParams.get( 'cmtitle' )!.replace( 'Категория:', '' )
				return { query: { categorymembers: ( pages[ category ] ?? [] ).map( title => ({ title }) ) } }
			}
		}

		$.$bog_filword_words = class extends $bog_filword_words {
			static override $ = $
		}

	}

	$mol_test({

		'slang keeps single words without rude ones'( $ ) {

			$bog_filword_words_mock( $, {
				'Молодёжные выражения/ru': [ 'кринж', 'жиза', 'а банана не хочешь?', 'ауф', 'бомбить', 'шняга', 'жопис', 'ок', 'выпендриваться' ],
				'Грубые выражения/ru': [ 'шняга' ],
			} )

			$mol_assert_equal( $.$bog_filword_words.list( 'slang' ).join( ',' ), 'КРИНЖ,ЖИЗА,АУФ,БОМБИТЬ' )

		},

		'anime merges wiki jargon without duplicates and survives shikimori outage'( $ ) {

			$bog_filword_words_mock( $, {
				'Жаргон анимешников/ru': [ 'кавай', 'вайфу', 'отаку' ],
				'Аниме/ru': [ 'отаку', 'сёнэн', 'обычный японский школьник' ],
			} )

			$mol_assert_equal( $.$bog_filword_words.list( 'anime' ).join( ',' ), 'КАВАЙ,ВАЙФУ,ОТАКУ,СЁНЭН' )

		},

		'anime takes one word titles and main heroes from shikimori'( $ ) {

			$bog_filword_words_mock( $, {
				'Жаргон анимешников/ru': [ 'кавай' ],
			}, {
				'/api/animes?order=popularity&limit=10': [
					{ id: 1, russian: 'Атака титанов' },
					{ id: 2, russian: 'Торадора!' },
				],
				'/api/animes/1/roles': [
					{ roles: [ 'Main' ], character: { russian: 'Эрен Йегер' } },
					{ roles: [ 'Supporting' ], character: { russian: 'Ханджи Зоэ' } },
					{ roles: [ 'Main' ], character: null },
				],
				'/api/animes/2/roles': [
					{ roles: [ 'Main' ], character: { russian: 'Тайга Айсака' } },
				],
			} )

			$mol_assert_equal( $.$bog_filword_words.list( 'anime' ).join( ',' ), 'КАВАЙ,ТОРАДОРА,ЭРЕН,ЙЕГЕР,ТАЙГА,АЙСАКА' )

		},

	})

}
