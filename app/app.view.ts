namespace $.$$ {

	export class $bog_filword_app extends $.$bog_filword_app {

		theme_dark() {
			return this.$.$mol_print.active() ? '$mol_theme_light' : super.theme_dark()
		}

		arg( key: string, next?: string ) {
			return this.$.$mol_state_arg.value( key, next ) ?? undefined
		}

		topic( next?: string ) {
			return this.arg( 'topic', next ) ?? super.topic()
		}

		fandom( next?: string ) {
			return this.arg( 'fandom', next ) ?? super.fandom()
		}

		shape( next?: string ) {
			return this.arg( 'shape', next ) ?? super.shape()
		}

		size( next?: number ) {
			const arg = this.arg( 'size', next === undefined ? undefined : String( next ) )
			return arg ? Number( arg ) : super.size()
		}

		controls() {
			return super.controls().filter( view => view !== this.Fandom() || this.topic() === 'fandom' )
		}

		@ $mol_mem
		fandom_dictionary() {
			const fandom = this.fandom()
			const found = this.$.$bog_filword_words.fandoms( this.fandom_query() )
			if( fandom in found ) return found
			return { [ fandom ]: this.$.$bog_filword_words.fandom_info( fandom ).russian, ... found }
		}

		side_count() {
			const size = Math.round( this.size() )
			return Number.isFinite( size ) ? Math.min( 20, Math.max( 5, size ) ) : 10
		}

		side_style() {
			return String( this.side_count() )
		}

		@ $mol_mem
		seed( next = 0 ) {
			return next
		}

		@ $mol_mem
		pool() {

			this.seed()

			const words = this.$.$bog_filword_words
			const anime = $mol_array_shuffle( words.anime() )
			const slang = $mol_array_shuffle( words.slang() )

			switch( this.topic() ) {
				case 'anime': return anime
				case 'slang': return slang
				case 'fandom': return [ ... $mol_array_shuffle( words.fandom( this.fandom() ) ), ... anime ]
			}

			const mix = [] as string[]
			for( let index = 0; index < Math.max( anime.length, slang.length ); ++index ) {
				if( index < anime.length ) mix.push( anime[ index ] )
				if( index < slang.length ) mix.push( slang[ index ] )
			}

			return mix
		}

		@ $mol_mem
		shape_cells() {
			const shape = this.shape()
			const name = ( shape in $bog_filword_shape_all ? shape : 'square' ) as $bog_filword_shape_name
			return $bog_filword_shape( name, this.side_count() )
		}

		@ $mol_mem
		field() {
			return $bog_filword_grid( this.pool(), this.side_count(), this.shape_cells() )
		}

		@ $mol_mem
		owner() {
			const owner = [] as number[]
			this.field().placed.forEach( ( item, index )=> item.cells.forEach( cell => owner[ cell ] = index ) )
			return owner
		}

		@ $mol_mem
		bounds() {
			const side = this.side_count()
			const rows = this.shape_cells().map( cell => Math.floor( cell / side ) )
			const cols = this.shape_cells().map( cell => cell % side )
			return {
				rows: [ Math.min( ... rows ), Math.max( ... rows ) ],
				cols: [ Math.min( ... cols ), Math.max( ... cols ) ],
			}
		}

		@ $mol_mem
		rows() {
			const [ from, till ] = this.bounds().rows
			return Array.from( { length: till - from + 1 }, ( _, index )=> this.Row( from + index ) )
		}

		cells( row: number ) {
			const [ from, till ] = this.bounds().cols
			return Array.from( { length: till - from + 1 }, ( _, index )=> this.Cell([ row, from + index ]) )
		}

		cell( [ row, col ]: readonly [ number, number ] ) {
			return row * this.side_count() + col
		}

		letter( id: readonly [ number, number ] ) {
			return this.field().letters[ this.cell( id ) ]
		}

		cell_void( id: readonly [ number, number ] ) {
			return !this.letter( id )
		}

		cell_answer( id: readonly [ number, number ] ) {
			return this.answers() && !this.cell_void( id )
		}

		cell_hue( id: readonly [ number, number ] ) {
			return `${ ( this.owner()[ this.cell( id ) ] ?? 0 ) * 137.5 % 360 }deg`
		}

		@ $mol_mem
		words() {
			return this.field().placed.map( item => item.word ).sort()
		}

		word_list() {
			return this.words().map( ( _, index )=> this.Word( index ) )
		}

		word( index: number ) {
			return this.words()[ index ]
		}

		shuffle() {
			this.seed( this.seed() + 1 )
		}

		print() {
			this.$.$mol_dom_context.print()
		}

	}

}
